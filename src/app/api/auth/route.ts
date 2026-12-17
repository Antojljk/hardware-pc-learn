import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { hashPassword, verifyPassword, createSession, destroySession } from '@/lib/auth';
import { checkRateLimit, resetRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/api-guard';
import {
  clearChallengeCookie,
  codesMatch,
  generateTwoFactorCode,
  isTwoFactorCode,
  maskEmail,
  readChallenge,
  sendTwoFactorCode,
  setChallengeCookie,
} from '@/lib/two-factor';

const RegisterSchema = z.object({
  email: z.string().email('Email invalide').max(120),
  username: z.string().min(3, 'Pseudo trop court').max(24).regex(/^[a-zA-Z0-9_]+$/, 'Caractères autorisés : lettres, chiffres, _'),
  password: z.string().min(6, 'Mot de passe : 6 caractères minimum').max(128),
});

const LoginSchema = z.object({
  identifier: z.string().min(3),
  password: z.string().min(6),
});

const TwoFactorSchema = z.object({
  code: z.string().regex(/^\d{6}$/, 'Code à 6 chiffres attendu.'),
});

// Limites du rate limiter par action. Voir src/lib/rate-limit.ts pour
// l'avertissement concernant l'usage en environnement serverless / multi-instance.
const RATE_LIMITS = {
  login:        { limit: 10, windowMs: 15 * 60 * 1000 }, // 10 tentatives       / 15 min / IP
  'login-2fa':  { limit: 10, windowMs: 15 * 60 * 1000 }, // 10 codes essayés    / 15 min / IP
  'resend-2fa': { limit: 3,  windowMs: 15 * 60 * 1000 }, // 3 renvois de code   / 15 min / IP
  register:     { limit: 3,  windowMs: 60 * 60 * 1000 }, // 3 créations         / 1 h    / IP
  guest:        { limit: 5,  windowMs: 60 * 60 * 1000 }, // 5 créations         / 1 h    / IP
} as const;

type RateLimitedAction = keyof typeof RATE_LIMITS;

function rateLimitResponse(retryAfterSeconds: number) {
  return NextResponse.json(
    { error: 'Trop de tentatives. Réessayez plus tard.' },
    {
      status: 429,
      headers: { 'Retry-After': String(retryAfterSeconds) },
    }
  );
}

function isRateLimitedAction(action: string | null): action is RateLimitedAction {
  return action !== null && Object.prototype.hasOwnProperty.call(RATE_LIMITS, action);
}

export async function POST(req: Request) {
  const url = new URL(req.url);
  const action = url.searchParams.get('action');
  const body = await req.json().catch(() => ({}));

  // --- Rate limiting (avant la validation Zod et les requêtes coûteuses) ---
  // On ne limite que les actions sensibles. `logout` reste non limité.
  if (isRateLimitedAction(action)) {
    const cfg = RATE_LIMITS[action];
    const key = `${getClientIp(req)}:${action}`;
    const result = checkRateLimit(key, cfg);
    if (!result.ok) {
      return rateLimitResponse(result.retryAfterSeconds);
    }
  }

  try {
    if (action === 'register') {
      const data = RegisterSchema.parse(body);
      const exists = await prisma.user.findFirst({
        where: { OR: [{ email: data.email }, { username: data.username }] },
      });
      if (exists) return NextResponse.json({ error: 'Email ou pseudo déjà utilisé' }, { status: 400 });
      const user = await prisma.user.create({
        data: {
          email: data.email,
          username: data.username,
          passwordHash: await hashPassword(data.password),
        },
      });

      // Comme à la connexion, on vérifie l'email avant d'ouvrir la session :
      // un code à 6 chiffres est envoyé, la session naît à l'étape `login-2fa`.
      const code = generateTwoFactorCode();
      await setChallengeCookie(user.id, code);

      try {
        await sendTwoFactorCode(user.email, code, 'register');
      } catch (e) {
        clearChallengeCookie();
        console.error('Envoi du code 2FA impossible:', e);
        return NextResponse.json(
          {
            error:
              "Compte créé, mais l'envoi du code de vérification a échoué. Utilisez l'onglet Connexion pour recevoir un nouveau code.",
          },
          { status: 503 }
        );
      }

      return NextResponse.json({ ok: true, requires2fa: true, email: maskEmail(user.email) });
    }

    if (action === 'login') {
      const data = LoginSchema.parse(body);
      const user = await prisma.user.findFirst({
        where: { OR: [{ email: data.identifier }, { username: data.identifier }] },
      });
      if (!user || !(await verifyPassword(data.password, user.passwordHash))) {
        return NextResponse.json({ error: 'Identifiants invalides' }, { status: 401 });
      }

      // Les comptes invités n'ont pas de vraie boîte mail : pas de 2FA.
      if (user.isGuest) {
        resetRateLimit(`${getClientIp(req)}:login`);
        await createSession(user.id);
        return NextResponse.json({ ok: true, username: user.username });
      }

      // Mot de passe correct : on n'ouvre PAS encore de session. Un code à
      // 6 chiffres est envoyé par email, la session sera créée à l'étape
      // `login-2fa` après vérification.
      const code = generateTwoFactorCode();
      await setChallengeCookie(user.id, code);

      try {
        await sendTwoFactorCode(user.email, code);
      } catch (e) {
        clearChallengeCookie();
        console.error('Envoi du code 2FA impossible:', e);
        return NextResponse.json(
          { error: "Envoi du code de vérification impossible pour le moment. Réessayez plus tard." },
          { status: 503 }
        );
      }

      return NextResponse.json({ ok: true, requires2fa: true, email: maskEmail(user.email) });
    }

    if (action === 'login-2fa') {
      const data = TwoFactorSchema.parse(body);
      const challenge = await readChallenge();
      if (!challenge) {
        return NextResponse.json(
          { error: 'Code expiré. Reconnectez-vous pour recevoir un nouveau code.' },
          { status: 400 }
        );
      }

      if (!isTwoFactorCode(data.code) || !codesMatch(data.code, challenge.code)) {
        return NextResponse.json({ error: 'Code invalide.' }, { status: 401 });
      }

      const user = await prisma.user.findUnique({ where: { id: challenge.uid } });
      if (!user) {
        clearChallengeCookie();
        return NextResponse.json({ error: 'Identifiants invalides' }, { status: 401 });
      }

      clearChallengeCookie();
      resetRateLimit(`${getClientIp(req)}:login`);
      resetRateLimit(`${getClientIp(req)}:login-2fa`);
      await createSession(user.id);
      return NextResponse.json({ ok: true, username: user.username });
    }

    if (action === 'resend-2fa') {
      const challenge = await readChallenge();
      if (!challenge) {
        return NextResponse.json(
          { error: 'Session de vérification expirée. Reconnectez-vous.' },
          { status: 400 }
        );
      }

      const user = await prisma.user.findUnique({ where: { id: challenge.uid } });
      if (!user || user.isGuest) {
        clearChallengeCookie();
        return NextResponse.json({ error: 'Identifiants invalides' }, { status: 401 });
      }

      const code = generateTwoFactorCode();
      await setChallengeCookie(user.id, code);

      try {
        await sendTwoFactorCode(user.email, code);
      } catch (e) {
        console.error('Renvoi du code 2FA impossible:', e);
        return NextResponse.json(
          { error: "Envoi du code impossible pour le moment. Réessayez plus tard." },
          { status: 503 }
        );
      }

      return NextResponse.json({ ok: true, email: maskEmail(user.email) });
    }

    if (action === 'logout') {
      clearChallengeCookie();
      await destroySession();
      return NextResponse.json({ ok: true });
    }

    if (action === 'guest') {
      const id = `guest_${Math.random().toString(36).slice(2, 10)}`;
      const user = await prisma.user.create({
        data: {
          email: `${id}@guest.local`,
          username: id,
          passwordHash: await hashPassword('guest'),
          isGuest: true,
        },
      });
      await createSession(user.id);
      return NextResponse.json({ ok: true, username: user.username });
    }

    return NextResponse.json({ error: 'Action inconnue' }, { status: 400 });
  } catch (e: unknown) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.issues[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}