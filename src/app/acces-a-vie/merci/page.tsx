import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/auth';
import { getStripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';
import '@/components/landing/landing.css';
import { AutoRedirect } from '@/app/parcours-technicien-sav/merci/AutoRedirect';

export const metadata: Metadata = {
  title: 'Merci, ton accès à vie est débloqué — Hardware PC Learn',
  robots: { index: false, follow: false },
};

// Toujours rendu côté serveur : l'état du compte change au moment où le
// visiteur revient de Stripe, une page mise en cache montrerait un accès faux.
export const dynamic = 'force-dynamic';

type Outcome =
  | { kind: 'activated' }
  | { kind: 'already' }
  | { kind: 'pending' }
  | { kind: 'mismatch' }
  | { kind: 'unknown' };

// Page de retour après l'achat de l'accès à vie (STRIPE_PRICE_LIFETIME).
//
// Elle vérifie elle-même la session Stripe auprès de l'API Stripe et débloque
// le plan ULTIMATE immédiatement, même si le webhook n'est pas encore passé
// (ou pas configuré). Le webhook reste en place comme filet de sécurité : il
// écrit le même plan, l'écriture est idempotente.
//
// Sécurité : l'accès n'est débloqué que pour le compte enregistré dans la
// session (`client_reference_id`) et seulement si la session correspond bien
// à l'offre accès à vie (`metadata.offer === 'lifetime'`) et qu'elle est
// payée. Une session d'abonnement payée ne peut donc pas débloquer l'accès à
// vie par erreur.
export default async function AccesAVieMerciPage({
  searchParams,
}: {
  searchParams: { session_id?: string };
}) {
  const sessionId =
    typeof searchParams.session_id === 'string' ? searchParams.session_id : null;
  const user = await getCurrentUser();

  let outcome: Outcome;

  if (!sessionId) {
    outcome = user?.plan === 'ULTIMATE' ? { kind: 'already' } : { kind: 'unknown' };
  } else {
    try {
      const stripe = getStripe();
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      const isPaid =
        session.payment_status === 'paid' ||
        session.payment_status === 'no_payment_required';
      const isLifetime = session.metadata?.offer === 'lifetime';
      const buyerId = session.client_reference_id;

      if (!isPaid) {
        outcome = { kind: 'pending' };
      } else if (!isLifetime || !buyerId) {
        outcome = { kind: 'unknown' };
      } else if (user && user.id !== buyerId) {
        // Session payée par un autre compte que celui connecté ici.
        outcome = { kind: 'mismatch' };
      } else {
        // Le cookie de session peut avoir expiré pendant le paiement : la
        // session Stripe payée désigne elle-même le compte à débloquer.
        const target =
          user ?? (await prisma.user.findUnique({ where: { id: buyerId } }));

        if (!target) {
          outcome = { kind: 'unknown' };
        } else {
          const customerId =
            typeof session.customer === 'string' ? session.customer : null;
          const needsPlan = target.plan !== 'ULTIMATE';
          const needsCustomer =
            !!customerId && target.stripeCustomerId !== customerId;

          if (needsPlan || needsCustomer) {
            await prisma.user.update({
              where: { id: target.id },
              data: {
                ...(needsPlan ? { plan: 'ULTIMATE' as const } : {}),
                ...(needsCustomer ? { stripeCustomerId: customerId } : {}),
              },
            });
          }

          outcome = needsPlan ? { kind: 'activated' } : { kind: 'already' };
        }
      }
    } catch (error) {
      // Paiement probablement valide mais vérification impossible : on
      // n'affiche pas d'échec, le webhook débloquera l'accès en quelques
      // secondes. Le visiteur est invité à ouvrir ses cours.
      console.error('Vérification du paiement Stripe impossible:', error);
      outcome = { kind: 'unknown' };
    }
  }

  const unlocked = outcome.kind === 'activated' || outcome.kind === 'already';

  // Sans cookie de session, l'accès du compte acheteur est débloqué quand la
  // session Stripe est vérifiée, mais il faut se reconnecter pour entrer.
  const mustLogin = !user && outcome.kind !== 'pending';

  return (
    <main className="l-landing">
      <div
        className="l-container"
        style={{ maxWidth: 560, paddingTop: 72, paddingBottom: 72 }}
      >
        <div className="card p-8 space-y-6 text-center">
          <div
            aria-hidden="true"
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: outcome.kind === 'pending' || outcome.kind === 'mismatch' ? '#FEF3C7' : '#ECFDF5',
              border: outcome.kind === 'pending' || outcome.kind === 'mismatch' ? '1px solid #FDE68A' : '1px solid #A7F3D0',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 26,
              color: outcome.kind === 'pending' || outcome.kind === 'mismatch' ? '#B45309' : '#059669',
              margin: '0 auto',
            }}
          >
            ✓
          </div>

          <div className="space-y-2">
            <h1 className="font-display font-semibold text-2xl text-text">
              {outcome.kind === 'pending'
                ? 'Paiement en cours de vérification'
                : outcome.kind === 'mismatch'
                  ? 'Ce paiement est lié à un autre compte'
                  : outcome.kind === 'unknown'
                    ? 'Vérification du paiement en cours'
                    : 'C’est bon : ton accès à vie est débloqué !'}
            </h1>
            <p className="text-muted">
              {outcome.kind === 'pending'
                ? 'Dès que le paiement est confirmé (quelques secondes), ton accès s’ouvre. Recharge cette page si besoin.'
                : outcome.kind === 'mismatch'
                  ? 'L’achat a été effectué avec un autre compte. Reconnecte-toi avec le compte utilisé pour le paiement pour retrouver ton accès.'
                  : outcome.kind === 'unknown'
                  ? 'Si tu viens de payer, ton accès s’active dès que le paiement est confirmé. Ouvre ton espace pour vérifier.'
                  : 'Tu as maintenant accès à tout le parcours, sans limite de durée : les 12 semaines, les ateliers pratiques et tous les outils.'}
            </p>
          </div>

          {outcome.kind === 'pending' ? null : mustLogin ? (
            <a href="/auth" className="btn-primary inline-block">
              Se connecter
            </a>
          ) : (
            <>
              <div className="text-left text-sm text-muted bg-bg-elev border border-border rounded-lg px-4 py-3 space-y-2">
                <p>
                  <strong className="text-text">1.</strong> Un reçu Stripe arrive
                  par email.
                </p>
                <p>
                  <strong className="text-text">2.</strong> Ouvre ton espace : les
                  12 semaines sont débloquées.
                </p>
                <p>
                  <strong className="text-text">3.</strong> Une question ? Écris à{' '}
                  <a
                    href="mailto:contact@hardwarepclearn.fr"
                    className="text-accent hover:underline"
                  >
                    contact@hardwarepclearn.fr
                  </a>
                  .
                </p>
              </div>

              {/* Lien classique (pas le routeur Next) : chargement serveur
                  complet, donc aucun état « avant achat » en cache. */}
              <a
                href={outcome.kind === 'mismatch' ? '/profil' : '/dashboard'}
                className="btn-primary inline-block"
              >
                {outcome.kind === 'mismatch' ? 'Changer de compte' : 'Ouvrir mon espace'}
              </a>

              {unlocked && <AutoRedirect href="/dashboard" seconds={5} />}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
