import { NextResponse } from 'next/server';
import { getStripe } from '@/lib/stripe';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { siteUrl } from '@/lib/site-url';
import { buildParcoursOffer, countEarlyBirdSales } from '@/lib/parcours-offer';

// Vente à l'unité du parcours « Technicien SAV ».
//
// Paiement unique (mode: 'payment'), pas d'abonnement. L'achat donne accès à
// tout le site : le webhook /api/stripe/webhook lit `metadata.plan` et passe
// le compte en ULTIMATE. Il lit aussi `metadata.offer` pour distinguer les
// ventes early bird des ventes au tarif normal.
//
// Les montants et le comptage des places early bird vivent dans
// `src/lib/parcours-offer.ts` : la page parcours affiche exactement le même
// tarif que celui facturé ici, il ne peut pas y avoir de divergence.

// Origine réellement utilisée par le visiteur : évite les redirections Stripe
// vers une ancienne adresse Vercel (404 DEPLOYMENT_NOT_FOUND).
function requestOrigin(request: Request): string {
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!host) return siteUrl();
  const proto = request.headers.get('x-forwarded-proto') ?? 'https';
  return `${proto}://${host}`;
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

    const stripe = getStripe();
    const offer = buildParcoursOffer(await countEarlyBirdSales(stripe));
    const isEarly = offer.earlyBird;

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
            unit_amount: offer.amount,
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