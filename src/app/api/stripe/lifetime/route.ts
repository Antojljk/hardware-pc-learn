import { NextResponse } from 'next/server';
import { getStripe } from '@/lib/stripe';
import { getCurrentUser } from '@/lib/auth';
import { siteUrl } from '@/lib/site-url';

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Connexion requise pour acheter.', redirect: '/auth' },
        { status: 401 },
      );
    }

    const stripe = getStripe();
    const base = siteUrl();

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: 'price_1ULg9URkSVAzmjB1ybFLE0Tp',
          quantity: 1,
        },
      ],
      mode: 'payment',
      // Indispensable : le webhook utilise ces champs pour créditer l'achat.
      client_reference_id: user.id,
      metadata: { plan: 'ULTIMATE', offer: 'lifetime' },
      success_url: `${base}/dashboard`,
      cancel_url: `${base}/offres`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    console.error('Stripe Lifetime Session Error:', error);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}