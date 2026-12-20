import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/auth';
import { getStripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';
import '@/components/landing/landing.css';
import { AutoRedirect } from './AutoRedirect';

export const metadata: Metadata = {
  title: 'Merci, ton parcours est débloqué — Hardware PC Learn',
  robots: { index: false, follow: false },
};

// Toujours rendu côté serveur : l'état du compte change au moment où le
// visiteur revient de Stripe, une page mise en cache montrerait un accès faux.
export const dynamic = 'force-dynamic';

type Outcome =
  | { kind: 'activated' }
  | { kind: 'already' }
  | { kind: 'pending' }
  | { kind: 'anonymous' }
  | { kind: 'unknown' };

// Page de retour après le paiement Stripe.
//
// Avant, l'accès n'était activé que par le webhook (asynchrone) : le visiteur
// arrivait ici et voyait encore les cadenas. Désormais, cette page vérifie
// elle-même la session Stripe et débloque le plan immédiatement. Le webhook
// reste en place comme filet de sécurité (il est idempotent : il écrit le même
// plan ULTIMATE).
export default async function MerciPage({
  searchParams,
}: {
  searchParams: { session_id?: string };
}) {
  const sessionId =
    typeof searchParams.session_id === 'string' ? searchParams.session_id : null;
  const user = await getCurrentUser();

  let outcome: Outcome;

  if (!user) {
    // Achat depuis un compte, mais la session cookie a expiré pendant le
    // paiement : on demande simplement de se reconnecter.
    outcome = { kind: 'anonymous' };
  } else if (!sessionId) {
    outcome = user.plan === 'ULTIMATE' ? { kind: 'already' } : { kind: 'unknown' };
  } else {
    try {
      const stripe = getStripe();
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      const isPaid =
        session.payment_status === 'paid' ||
        session.payment_status === 'no_payment_required';

      if (!isPaid) {
        outcome = { kind: 'pending' };
      } else {
        // Débloque l'accès tout de suite, même si le webhook n'est pas encore
        // passé. L'écriture est idempotente : pas de double effet si le
        // webhook arrive ensuite.
        if (user.plan !== 'ULTIMATE') {
          const customerId =
            typeof session.customer === 'string' ? session.customer : null;
          await prisma.user.update({
            where: { id: user.id },
            data: {
              plan: 'ULTIMATE',
              ...(customerId ? { stripeCustomerId: customerId } : {}),
            },
          });
          outcome = { kind: 'activated' };
        } else {
          outcome = { kind: 'already' };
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
              background: '#ECFDF5',
              border: '1px solid #A7F3D0',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 26,
              color: '#059669',
              margin: '0 auto',
            }}
          >
            ✓
          </div>

          <div className="space-y-2">
            <h1 className="font-display font-semibold text-2xl text-text">
              {outcome.kind === 'anonymous'
                ? 'Ton paiement est bien noté !'
                : outcome.kind === 'pending'
                  ? 'Paiement en cours de vérification'
                  : 'C’est bon : ton parcours est débloqué !'}
            </h1>
            <p className="text-muted">
              {outcome.kind === 'anonymous'
                ? 'Connecte-toi avec le compte utilisé pour l’achat : l’accès complet se débloque automatiquement.'
                : outcome.kind === 'pending'
                  ? 'Dès que le paiement est confirmé (quelques secondes), tes cours s’ouvrent. Recharge la page si besoin.'
                  : outcome.kind === 'unknown'
                    ? 'Ton accès s’active automatiquement d’ici quelques secondes. Ouvre tes cours pour vérifier.'
                    : 'Tu as maintenant accès aux 12 semaines, aux ateliers pratiques et à tous les outils du parcours.'}
            </p>
          </div>

          {outcome.kind === 'anonymous' ? (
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
                  <strong className="text-text">2.</strong> Ouvre tes cours : les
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
              <a href="/cours" className="btn-primary inline-block">
                Commencer mes cours
              </a>

              {(outcome.kind === 'activated' ||
                outcome.kind === 'already' ||
                outcome.kind === 'unknown') && (
                <AutoRedirect href="/cours" seconds={5} />
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}