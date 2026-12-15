import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAccessToken, paypalBase } from '@/lib/paypal';

async function verifyPayPalWebhookSignature(req: NextRequest, body: unknown) {
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  if (!webhookId) {
    throw new Error('PAYPAL_WEBHOOK_ID is not configured');
  }

  const accessToken = await getAccessToken();
  const verifyResponse = await fetch(`${paypalBase}/v1/notifications/verify-webhook-signature`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      transmission_id: req.headers.get('paypal-transmission-id'),
      transmission_time: req.headers.get('paypal-transmission-time'),
      cert_url: req.headers.get('paypal-cert-url'),
      auth_algo: req.headers.get('paypal-auth-algo'),
      transmission_sig: req.headers.get('paypal-transmission-sig'),
      webhook_id: webhookId,
      webhook_event: body,
    }),
  });

  if (!verifyResponse.ok) {
    console.error('PayPal verify-webhook-signature:', verifyResponse.status);
    return false;
  }
  const data = await verifyResponse.json();
  return data.verification_status === 'SUCCESS';
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    const isValid = await verifyPayPalWebhookSignature(req, body);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }
    
    if (body.event_type === 'PAYMENT.CAPTURE.COMPLETED') {
      const resource = body.resource;
      const customId = resource.custom_id; 
      
      // For simplicity, we assume the custom_id format is "userId:PLAN" or just userId
      // Let's handle both: "userId:PRO" or "userId" (defaulting to ESSENTIEL)
      const [userId, plan] = customId ? customId.split(':') : [];

      if (!userId) {
        console.error('PayPal Webhook: Missing userId in custom_id');
        return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
      }

      const finalPlan = (plan as 'FREE' | 'ESSENTIEL' | 'PRO' | 'ULTIMATE') || 'ESSENTIEL';

      await prisma.user.update({
        where: { id: userId },
        data: {
          plan: finalPlan,
        },
      });

      console.log(`PayPal Webhook: Updated plan to ${finalPlan} for user ${userId}`);
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error('PayPal Webhook Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
