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

export type TwoFactorPurpose = 'login' | 'register';

// Email transactionnel : styles inline + table simple pour rester lisible
// dans Outlook, Gmail et Apple Mail. Charte du site (bleu #2563EB).
function renderTwoFactorEmail(code: string, purpose: TwoFactorPurpose) {
  const isRegister = purpose === 'register';
  const title = isRegister ? 'Bienvenue sur Hardware PC Learn' : 'Votre code de connexion';
  const intro = isRegister
    ? 'Votre compte est presque prêt : saisissez ce code pour finaliser votre inscription.'
    : 'Voici votre code à usage unique pour accéder à votre espace.';

  const html = `<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F5F5F5;font-family:Inter,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F5F5;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:16px;">
        <tr><td style="padding:32px 32px 8px 32px;">
          <div style="font-size:15px;font-weight:700;color:#2563EB;letter-spacing:0.4px;">HARDWARE PC LEARN</div>
          <h1 style="margin:16px 0 8px 0;font-size:21px;line-height:1.3;color:#0A0A0A;font-weight:700;">${title}</h1>
          <p style="margin:0;font-size:15px;line-height:1.6;color:#4B5563;">${intro}</p>
        </td></tr>
        <tr><td align="center" style="padding:20px 32px 4px 32px;">
          <div style="display:inline-block;background:#EFF6FF;border:1px solid #BFDBFE;border-radius:12px;padding:18px 28px;font-family:'Courier New',Consolas,monospace;font-size:34px;font-weight:700;letter-spacing:10px;color:#1D4ED8;">${code}</div>
        </td></tr>
        <tr><td style="padding:12px 32px 24px 32px;">
          <p style="margin:0;font-size:13px;line-height:1.5;color:#6B7280;text-align:center;">Ce code est valable 10 minutes et ne peut servir qu'une fois.</p>
        </td></tr>
        <tr><td style="padding:0 32px;"><div style="border-top:1px solid #F0F0F0;"></div></td></tr>
        <tr><td style="padding:20px 32px 28px 32px;">
          <p style="margin:0 0 8px 0;font-size:12px;line-height:1.6;color:#6B7280;">Vous n'êtes pas à l'origine de cette demande ? Ignorez cet email : aucune action ne sera effectuée. Si cela se répète, pensez à changer votre mot de passe.</p>
          <p style="margin:0;font-size:12px;color:#9CA3AF;"><a href="https://hardwarepclearn.fr" style="color:#2563EB;text-decoration:none;">hardwarepclearn.fr</a> · La formation au métier de technicien SAV</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text =
    `${title}\n\n` +
    `${intro}\n\n` +
    `Code : ${code}\n\n` +
    `Ce code est valable 10 minutes et ne peut servir qu'une fois.\n\n` +
    `Vous n'êtes pas à l'origine de cette demande ? Ignorez cet email.\n\n` +
    `hardwarepclearn.fr`;

  const subject = isRegister
    ? 'Finalisez votre inscription — Hardware PC Learn'
    : 'Votre code de connexion — Hardware PC Learn';

  return { subject, html, text };
}

export async function sendTwoFactorCode(
  email: string,
  code: string,
  purpose: TwoFactorPurpose = 'login',
) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error('RESEND_API_KEY manquante');
  }

  const { subject, html, text } = renderTwoFactorEmail(code, purpose);
  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM ?? 'onboarding@resend.dev',
    to: email,
    subject,
    html,
    text,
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