import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp, tooManyRequests } from '@/lib/api-guard';

const VISITOR_COOKIE = 'hwl_vid';

const TrackSchema = z.object({
  // Chemin interne uniquement (pas d'URL absolue ni de //hôte).
  url: z
    .string()
    .trim()
    .min(1)
    .max(512)
    .regex(/^\/(?!\/)/, 'Chemin interne attendu.'),
  visitorId: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .regex(/^[A-Za-z0-9_-]+$/)
    .optional(),
});

export async function POST(req: NextRequest) {
  // Anti-flood : l'écriture en base n'a aucune raison de dépasser 120/min/IP.
  const limited = checkRateLimit(`track:${getClientIp(req)}`, {
    limit: 120,
    windowMs: 60 * 1000,
  });
  if (!limited.ok) return tooManyRequests(limited.retryAfterSeconds);

  const body = await req.json().catch(() => null);
  const parsed = TrackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Requête invalide.' },
      { status: 400 },
    );
  }

  // Identité dérivée du serveur uniquement : le client ne peut pas
  // attribuer une visite à un autre utilisateur ni forger un email.
  const user = await getCurrentUser();
  const visitorId = parsed.data.visitorId ?? req.cookies.get(VISITOR_COOKIE)?.value;
  if (!visitorId) {
    return NextResponse.json({ error: 'visitorId requis' }, { status: 400 });
  }

  try {
    await prisma.pageView.create({
      data: {
        url: parsed.data.url,
        visitorId,
        userId: user?.id ?? null,
        email: user?.email ?? null,
      },
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (e) {
    console.error('Tracking failed:', e);
    return NextResponse.json({ error: 'Tracking failed' }, { status: 500 });
  }
}