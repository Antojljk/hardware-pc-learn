// src/lib/api-guard.ts
//
// Petits utilitaires partagés par les routes API :
//   - getClientIp   : clé opaque de rate limiting (aucune valeur loguée)
//   - tooManyRequests : réponse 429 cohérente avec en-tête Retry-After

import { NextResponse } from 'next/server';

/**
 * Extrait l'IP du client en privilégiant les en-têtes de proxy de confiance.
 * Sur Vercel, `x-forwarded-for` est renseigné par la plateforme.
 */
export function getClientIp(req: Request): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) {
    // On prend la première IP de la liste (client d'origine selon le spec).
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }
  const real = req.headers.get('x-real-ip');
  if (real) return real;
  return 'unknown';
}

export function tooManyRequests(
  retryAfterSeconds: number,
  message = 'Trop de requêtes. Réessayez plus tard.',
) {
  return NextResponse.json(
    { error: message },
    {
      status: 429,
      headers: { 'Retry-After': String(retryAfterSeconds) },
    },
  );
}