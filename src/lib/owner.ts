// =============================================================================
// Comptes « propriétaire » — accès anticipé à la nouvelle offre
// =============================================================================
// Pendant la phase d'accès anticipé, seuls les comptes listés ici peuvent
// utiliser l'application (cours, dashboard, parcours…). Tous les autres
// visiteurs connectés sont renvoyés vers /acces-anticipe.
//
// Pour ajouter un compte sans redéploiement, renseigner OWNER_EMAILS dans
// l'environnement du serveur (adresses séparées par des virgules).
//
// OWNER_EMAILS ne doit PAS être préfixé par NEXT_PUBLIC_ : la liste reste
// côté serveur et n'est jamais exposée au navigateur.
// =============================================================================

const DEFAULT_OWNER_EMAILS = ['antoine.drutel@gmail.com'];

function normalizeEmail(email?: string | null): string | null {
  if (!email) return null;
  const value = email.trim().toLowerCase();
  return value || null;
}

function ownerEmails(): string[] {
  const fromEnv = (process.env.OWNER_EMAILS ?? '')
    .split(',')
    .map((email) => normalizeEmail(email))
    .filter((email): email is string => Boolean(email));

  return Array.from(
    new Set([
      ...DEFAULT_OWNER_EMAILS.map((email) => email.toLowerCase()),
      ...fromEnv,
    ]),
  );
}

export function isOwnerEmail(email?: string | null): boolean {
  const value = normalizeEmail(email);
  return value != null && ownerEmails().includes(value);
}

export function isOwnerUser(user?: { email?: string | null } | null): boolean {
  return isOwnerEmail(user?.email);
}