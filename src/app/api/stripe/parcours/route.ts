import { NextResponse } from 'next/server';
import { getStripe } from '@/lib/stripe';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { siteUrl } from '@/lib/site-url';
import type Stripe from 'stripe';

// Vente à l'unité du parcours « Technicien SAV ».
//
// Paiement unique (mode: 'payment'), pas d'abonnement. L'achat donne accès à
// tout le site : le webhook /api/stripe/webhook lit `metadata.plan` et passe
// le compte en ULTIMATE. Il lit aussi `metadata.offer` pour distinguer les
// ventes early bird des ventes au tarif normal.
//
// Les montants sont définis directement ici (en centimes d'euro), via
// `price_data` : plus aucun ID de prix (price_...) ou de produit (prod_...)
// à copier depuis le Dashboard, et aucun problème de mode test/live.
// Les variables d'env peuvent contenir un montant en centimes pour ajuster :
//   - STRIPE_PRICE_PARCOURS_EARLY : 4900 (49 €)
//   - STRIPE_PRICE_PARCOURS       : 9900 (99 €)

const EARLY_BIRD_LIMIT = 10;
const EARLY_BIRD_AMOUNT = 4900;
const STANDARD_AMOUNT = 9900;

// Un montant en centimes depuis l'env, sinon la valeur par défaut.
function amountFromEnv(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

// Origine réellement utilisée par le visiteur : évite les redirections Stripe
// vers une ancienne adresse Vercel (404 DEPLOYMENT_NOT_FOUND).
function requestOrigin(request: Request): string {
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!host) return siteUrl();
  const proto = request.headers.get('x-forwarded-proto') ?? 'https';
  return `${proto}://${host}`;
}

// Source de vérité pour les places early bird : les sessions de paiement
// réellement payées dans Stripe. Évite une migration de base et reste exact
// même si le webhook a du retard.
async function countEarlyBirdSales(stripe: Stripe): Promise<number> {
  let paid = 0;
  let startingAfter: string | undefined;

  for (let page = 0; page < 10; page++) {
    const params: Stripe.Checkout.SessionListParams = { limit: 100 };
    if (startingAfter) params.starting_after = startingAfter;

    const sessions = await stripe.checkout.sessions.list(params);
    for (const session of sessions.data) {
      if (session.metadata?.offer === 'parcours-early' && session.payment_status === 'paid') {
        paid += 1;
      }
    }

    if (!sessions.has_more || sessions.data.length === 0) break;
    startingAfter = sessions.data[sessions.data.length - 1].id;
  }

  return paid;
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Connecte-toi pour réserver ta place.', code: 'unauthorized' },
        { status: 401 }
      );
    }

    const earlyAmount = amountFromEnv(process.env.STRIPE_PRICE_PARCOURS_EARLY, EARLY_BIRD_AMOUNT);
    const standardAmount = amountFromEnv(process.env.STRIPE_PRICE_PARCOURS, STANDARD_AMOUNT);

    const stripe = getStripe();
    const earlySales = await countEarlyBirdSales(stripe);
    const isEarly = earlySales < EARLY_BIRD_LIMIT;

    let customerId = user.stripeCustomerId;
    if (customerId) {
      try {
        await stripe.customers.retrieve(customerId);
      } catch {
        customerId = null;
      }
    }

    if (!customerId) {
      const customer = await stripe.customers.create({ email: user.email });
      customerId = customer.id;
      await prisma.user.update({
        where: { id: user.id },
        data: { stripeCustomerId: customerId },
      });
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: isEarly
                ? 'Parcours Technicien SAV — Tarif early bird'
                : 'Parcours Technicien SAV en 12 semaines',
            },
            unit_amount: isEarly ? earlyAmount : standardAmount,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${requestOrigin(request)}/parcours-technicien-sav/merci?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${requestOrigin(request)}/parcours-technicien-sav#tarif`,
      client_reference_id: user.id,
      metadata: {
        plan: 'ULTIMATE',
        offer: isEarly ? 'parcours-early' : 'parcours',
      },
    });

    return NextResponse.json({ url: session.url, earlyBird: isEarly });
  } catch (error) {
    console.error('Stripe parcours session error:', error);
    return NextResponse.json(
      { error: 'Impossible de lancer le paiement pour le moment. Réessaie dans un instant.' },
      { status: 500 }
    );
  }
}