import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import { prisma } from './prisma';
import { isAdminUser } from './admin';

const COOKIE = 'hwl_session';
const TTL_DAYS = 30;
const MIN_SECRET_LENGTH = 32;
const DEV_FALLBACK_SECRET = 'dev-secret-hardware-pc-learn-please-change-in-prod-9k2';

function resolveJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  const isProd = process.env.NODE_ENV === 'production';

  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    if (isProd) {
      throw new Error(
        `JWT_SECRET manquant ou trop court (${MIN_SECRET_LENGTH} caractères minimum requis en production).`
      );
    }
    return new TextEncoder().encode(DEV_FALLBACK_SECRET);
  }
  return new TextEncoder().encode(secret);
}

const SECRET = resolveJwtSecret();

// Accès contrôlé au secret JWT pour les modules d'authentification
// complémentaires (ex. vérification en deux étapes).
export function getJwtSecretKey(): Uint8Array {
  return SECRET;
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}
export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const token = await new SignJWT({ uid: userId, email: user?.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${TTL_DAYS}d`)
    .sign(SECRET);
  cookies().set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: TTL_DAYS * 86400,
  });
}

export async function destroySession() {
  cookies().delete(COOKIE);
}

export async function getCurrentUser() {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, SECRET);
    const uid = payload.uid as string;
    // `await` indispensable : une erreur base de données doit être interceptée
    // par le catch pour renvoyer `null` plutôt que rejeter la promesse.
    return await prisma.user.findUnique({ where: { id: uid } });
  } catch {
    return null;
  }
}

export async function requireUser() {
  const u = await getCurrentUser();
  if (!u) throw new Error('UNAUTHENTICATED');
  return u;
}

export async function requireAdmin() {
  const u = await requireUser();
  if (!isAdminUser(u.id)) {
    throw new Error('FORBIDDEN');
  }
  return u;
}

export async function getCurrentUserId(): Promise<string | null> {
  const user = await getCurrentUser();
  return user?.id ?? null;
}
