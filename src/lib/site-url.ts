// URL publique du site, avec un fallback si aucune variable n'est définie.
// Utilisée pour les redirections Stripe (success/cancel).
const DEFAULT_SITE_URL = 'https://hardware-pc-learn.vercel.app';

export function siteUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    DEFAULT_SITE_URL;
  return url.replace(/\/$/, '');
}