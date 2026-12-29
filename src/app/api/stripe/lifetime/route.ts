import { NextResponse } from 'next/server';
import { getStripe } from '@/lib/stripe';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { siteUrl } from '@/lib/site-url';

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
        { error: 'Connexion requise pour acheter.', redirect: '/auth' },
        { status: 401 },
      );
    }

    const priceId = process.env.STRIPE_PRICE_LIFETIME?.trim();
    if (!priceId || !priceId.startsWith('price_')) {
      console.error('STRIPE_PRICE_LIFETIME manquante ou invalide');
      return NextResponse.json(
        { error: 'Paiement indisponible pour le moment.' },
        { status: 503 },
      );
    }

    const stripe = getStripe();

    // Même client Stripe que les autres achats du compte : le webhook
    // (checkout.session.completed, charge.refunded) retrouve l'utilisateur
    // grâce à session.customer, et le remboursement grâce à stripeCustomerId.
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

    const base = requestOrigin(request);

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'payment',
      // Indispensable : le webhook et la page de retour utilisent ces champs
      // pour créditer l'achat au bon compte.
      client_reference_id: user.id,
      metadata: { plan: 'ULTIMATE', offer: 'lifetime' },
      success_url: `${base}/acces-a-vie/merci?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/offres`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    console.error('Stripe Lifetime Session Error:', error);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
