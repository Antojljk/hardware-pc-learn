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
// Les prix sont configurés côté Stripe Dashboard :
//   - STRIPE_PRICE_PARCOURS_EARLY : 49 € (paiement unique)
//   - STRIPE_PRICE_PARCOURS       : 99 € (paiement unique)

const EARLY_BIRD_LIMIT = 10;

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

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Connecte-toi pour réserver ta place.', code: 'unauthorized' },
        { status: 401 }
      );
    }

    const earlyPriceId = process.env.STRIPE_PRICE_PARCOURS_EARLY;
    const standardPriceId = process.env.STRIPE_PRICE_PARCOURS;
    if (!earlyPriceId || !standardPriceId) {
      return NextResponse.json(
        {
          error: "Les ventes ne sont pas encore ouvertes. Inscris-toi sur la liste d'attente.",
          code: 'not_configured',
        },
        { status: 503 }
      );
    }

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
        { price: isEarly ? earlyPriceId : standardPriceId, quantity: 1 },
      ],
      mode: 'payment',
      success_url: `${siteUrl()}/parcours-technicien-sav/merci?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl()}/parcours-technicien-sav#tarif`,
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