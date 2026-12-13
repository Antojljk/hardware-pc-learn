// =============================================================================
// Référentiel des administrateurs
// =============================================================================
// Source unique de vérité pour les droits admin. Pour ajouter un compte sans
// redéploiement, renseigner ADMIN_USER_IDS dans l'environnement du serveur
// (identifiants séparés par des virgules).
//
// ⚠️ ADMIN_USER_IDS ne doit PAS être préfixé par NEXT_PUBLIC_ : il reste
// côté serveur. Le composant Sidebar (client) ne voit donc que le fallback
// ci-dessous ; pour un second admin côté UI, passer un prop `isAdmin` depuis
// un composant serveur.
// =============================================================================

const DEFAULT_ADMIN_IDS = ['cmt6fgcg50000ju04upia45gp'];

function adminUserIds(): string[] {
  const fromEnv = (process.env.ADMIN_USER_IDS ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
  return Array.from(new Set([...DEFAULT_ADMIN_IDS, ...fromEnv]));
}

export function isAdminUser(userId?: string | null): boolean {
  if (!userId) return false;
  return adminUserIds().includes(userId);
}