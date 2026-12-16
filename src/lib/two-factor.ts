import { randomInt, timingSafeEqual } from 'crypto';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { Resend } from 'resend';
import { getJwtSecretKey } from './auth';

// Vérification en deux étapes par email.
// Le code n'est jamais stocké en base : il vit dans un JWT signé, placé dans
// un cookie HttpOnly de courte durée. Impossible donc de le lire côté client.

const CHALLENGE_COOKIE = 'hwl_2fa';
const CHALLENGE_TTL_SECONDS = 10 * 60;
const CODE_PATTERN = /^\d{6}$/;

export function generateTwoFactorCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, '0');
}

export function isTwoFactorCode(value: unknown): value is string {
  return typeof value === 'string' && CODE_PATTERN.test(value);
}

// Comparaison à temps constant : une simple `===` laisserait fuiter des
// informations via le temps de réponse.
export function codesMatch(input: string, expected: string): boolean {
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function setChallengeCookie(userId: string, code: string) {
  const token = await new SignJWT({ uid: userId, code, type: '2fa' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${CHALLENGE_TTL_SECONDS}s`)
    .sign(getJwtSecretKey());

  cookies().set(CHALLENGE_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: CHALLENGE_TTL_SECONDS,
  });
}

export async function readChallenge(): Promise<{ uid: string; code: string } | null> {
  const token = cookies().get(CHALLENGE_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey());
    if (payload.type !== '2fa') return null;
    const uid = payload.uid;
    const code = payload.code;
    if (typeof uid !== 'string' || typeof code !== 'string') return null;
    return { uid, code };
  } catch {
    return null;
  }
}

export function clearChallengeCookie() {
  cookies().delete(CHALLENGE_COOKIE);
}

export async function sendTwoFactorCode(email: string, code: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error('RESEND_API_KEY manquante');
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM ?? 'onboarding@resend.dev',
    to: email,
    subject: 'Votre code de connexion HardwarePC',
    html:
      `<p>Voici votre code de connexion :</p>` +
      `<p style="font-size:28px;font-weight:bold;letter-spacing:6px">${code}</p>` +
      `<p>Ce code expire dans 10 minutes. Si vous n'êtes pas à l'origine de cette demande, ` +
      `ignorez cet email et changez votre mot de passe.</p>`,
  });

  if (error) {
    throw new Error(`Resend: ${error.message}`);
  }
}

// Masque l'adresse pour l'afficher dans l'interface (a***@domaine.com).
export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return '***';
  const visible = local.slice(0, 1);
  return `${visible}${'*'.repeat(Math.max(2, local.length - 1))}@${domain}`;
}