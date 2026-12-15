import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp, tooManyRequests } from '@/lib/api-guard';

// Anti-spam : 10 inscriptions / 1 h / IP.
const RATE_LIMIT = { limit: 10, windowMs: 60 * 60 * 1000 };

const schema = z.object({
  email: z.string().trim().email('Adresse email invalide.').max(254),
  name: z.string().trim().max(80).optional(),
  // Champ piège invisible : un humain le laisse vide, un bot le remplit.
  website: z.string().max(200).optional(),
});

export async function POST(req: Request) {
  const limited = checkRateLimit(`waitlist:${getClientIp(req)}`, RATE_LIMIT);
  if (!limited.ok) return tooManyRequests(limited.retryAfterSeconds);

  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }

  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Adresse email invalide.' },
      { status: 400 },
    );
  }

  // Bot détecté : on répond « succès » sans rien enregistrer.
  if (parsed.data.website) {
    return NextResponse.json({ ok: true });
  }

  const email = parsed.data.email.toLowerCase();
  const name = parsed.data.name || null;

  try {
    await prisma.waitlistEntry.upsert({
      where: { email },
      update: { name: name ?? undefined },
      create: {
        email,
        name,
        source: 'parcours-technicien-sav',
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      {
        error:
          "Impossible d'enregistrer ton email pour le moment. Réessaie dans quelques minutes.",
      },
      { status: 500 },
    );
  }
}