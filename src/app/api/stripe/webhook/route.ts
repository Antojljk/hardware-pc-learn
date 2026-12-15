import { NextResponse } from 'next/server';
import { getStripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';
import Stripe from 'stripe';

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error('STRIPE_WEBHOOK_SECRET manquante');
    return NextResponse.json({ error: 'Webhook non configuré.' }, { status: 503 });
  }

  const body = await req.text();
  const sig = req.headers.get('stripe-signature');
  const stripe = getStripe();

  let event;

  try {
    if (!sig) throw new Error('Signature absente');
    event = stripe.webhooks.constructEvent(body, sig, secret);
  } catch (err) {
    // Détail loggé côté serveur uniquement : la réponse reste générique.
    console.error('Stripe webhook signature invalide:', err);
    return NextResponse.json({ error: 'Signature invalide.' }, { status: 400 });
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.client_reference_id;
      const plan = session.metadata?.plan;
      const stripeCustomerId = typeof session.customer === 'string' ? session.customer : null;
      const stripeSubscriptionId = typeof session.subscription === 'string' ? session.subscription : null;

      if (!userId) {
        return NextResponse.json({ error: 'Missing client_reference_id' }, { status: 400 });
      }

      await prisma.user.update({
        where: { id: userId },
        data: {
          plan: plan as 'FREE' | 'ESSENTIEL' | 'PRO' | 'ULTIMATE',
          stripeCustomerId,
          stripeSubscriptionId,
        },
      });

      break;
    }
    case 'charge.refunded': {
      const charge = event.data.object as Stripe.Charge;
      const stripeCustomerId = charge.customer as string;

      const user = await prisma.user.findUnique({
        where: { stripeCustomerId },
      });

      if (user) {
        await prisma.user.update({
          where: { id: user.id },
          data: { plan: 'FREE' as const },
        });
      }
      break;
    }
    case 'customer.subscription.updated':

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      const stripeSubscriptionId = subscription.id;
      
      const user = await prisma.user.findUnique({
        where: { stripeSubscriptionId },
      });

      if (user) {
        const newPlan = event.type === 'customer.subscription.deleted' 
          ? 'FREE' 
          : (subscription.items.data[0].price.id === process.env.STRIPE_PRICE_ESSENTIEL ? 'ESSENTIEL' : 
             subscription.items.data[0].price.id === process.env.STRIPE_PRICE_PRO ? 'PRO' : 
             subscription.items.data[0].price.id === process.env.STRIPE_PRICE_ULTIMATE ? 'ULTIMATE' : 'FREE');

// eslint-disable-next-line @typescript-eslint/no-explicit-any
        await prisma.user.update({
          where: { id: user.id },
          data: { plan: newPlan as 'FREE' | 'ESSENTIEL' | 'PRO' | 'ULTIMATE' },
        });
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
