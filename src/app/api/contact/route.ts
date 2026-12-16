import { NextResponse } from 'next/server';
import { z } from 'zod';
import { Resend } from 'resend';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp, tooManyRequests } from '@/lib/api-guard';

const ContactSchema = z.object({
  name: z.string().trim().min(1, 'Nom requis.').max(80),
  email: z.string().trim().email('Adresse email invalide.').max(254),
  subject: z.string().trim().min(1, 'Sujet requis.').max(120),
  message: z.string().trim().min(1, 'Message requis.').max(4000),
});

// Anti-relais : 5 messages / 1 h / IP.
const RATE_LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 };

// Échappement HTML : les valeurs viennent du visiteur et finissent dans un email.
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Retire les caractères de contrôle d'un en-tête d'email (anti-injection CRLF).
function sanitizeHeader(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim();
}

export async function POST(req: Request) {
  const limited = checkRateLimit(`contact:${getClientIp(req)}`, RATE_LIMIT);
  if (!limited.ok) return tooManyRequests(limited.retryAfterSeconds);

  const body = await req.json().catch(() => null);
  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Requête invalide.' },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('RESEND_API_KEY manquante');
    return NextResponse.json({ error: 'Envoi indisponible.' }, { status: 503 });
  }

  const { name, email, subject, message } = parsed.data;

  try {
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from: process.env.RESEND_FROM ?? 'onboarding@resend.dev',
      to: 'antoine.drutel@gmail.com',
      subject: `[HardwarePC Contact] ${sanitizeHeader(subject)}`,
      html:
        `<p><strong>De :</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>` +
        `<p><strong>Message :</strong> ${escapeHtml(message).replace(/\n/g, '<br>')}</p>`,
    });

    return NextResponse.json({ message: 'Sent' }, { status: 200 });
  } catch (e) {
    console.error('Contact email failed:', e);
    return NextResponse.json({ error: 'Error sending email' }, { status: 500 });
  }
}
