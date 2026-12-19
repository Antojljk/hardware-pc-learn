import { UpgradeWall } from '@/components/paywall/UpgradeWall';
import { getCurrentUser } from '@/lib/auth';
import { canAccess } from '@/lib/plans';

// Deuxième niveau d'accès de l'espace élève :
//  - ouvert à tous : tableau de bord, cours de base (8 leçons offertes),
//    page d'achat `/parcours-technicien-sav` et gestion du compte ;
//  - ce groupe `(locked)` : tout le reste (quiz, examens, ateliers,
//    ressources, progression…) s'affiche uniquement après l'achat.
// Tant que le plan ne donne pas accès aux cours complets, on rend le mur
// d'achat à la place du contenu — la page garde la même URL.
export default async function LockedLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  if (!canAccess(user?.plan, 'courses_full', user?.id)) {
    return <UpgradeWall />;
  }

  return <>{children}</>;
}