import type Stripe from 'stripe';
import { getStripe } from './stripe';

// Offre du parcours « Technicien SAV » : un seul prix, early bird limité à
// 10 places payées. Source de vérité : les sessions Checkout réellement
// payées dans Stripe (aucune table en base, exact même si le webhook a du
// retard). Le montant affiché est celui des prix Stripe désignés par
// STRIPE_PRICE_PARCOURS_EARLY et STRIPE_PRICE_PARCOURS, utilisés aussi par
// l'API de paiement : le tarif montré et le tarif facturé ne peuvent pas
// diverger.

export const EARLY_BIRD_LIMIT = 10;
export const EARLY_BIRD_AMOUNT = 4900;
export const STANDARD_AMOUNT = 9900;

export type ParcoursOffer = {
  /** Des places early bird restent-elles ? */
  earlyBird: boolean;
  /** Places early bird restantes (0 une fois les 10 vendues). */
  remaining: number;
  /** Taille de la promotion early bird. */
  limit: number;
  /** Tarif early bird, en centimes. */
  earlyAmount: number;
  /** Tarif normal, en centimes. */
  standardAmount: number;
  /** Tarif appliqué aujourd'hui, en centimes. */
  amount: number;
};

export type ParcoursAmounts = { earlyAmount: number; standardAmount: number };

// Les variables d'env portent l'identifiant du prix Stripe (price_...).
// Un montant en centimes reste accepté pour les anciennes configurations.
function priceIdFromEnv(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed && trimmed.startsWith('price_') ? trimmed : null;
}

function amountFromEnv(value: string | undefined, fallback: number): number {
  const trimmed = value?.trim();
  if (!trimmed || trimmed.startsWith('price_')) return fallback;
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

// Identifiants des prix Stripe utilisés au paiement (null si absents ou
// remplacés par un ancien montant en centimes).
export function parcoursPriceIds(): { early: string | null; standard: string | null } {
  return {
    early: priceIdFromEnv(process.env.STRIPE_PRICE_PARCOURS_EARLY),
    standard: priceIdFromEnv(process.env.STRIPE_PRICE_PARCOURS),
  };
}

export function parcoursAmounts(): ParcoursAmounts {
  return {
    earlyAmount: amountFromEnv(process.env.STRIPE_PRICE_PARCOURS_EARLY, EARLY_BIRD_AMOUNT),
    standardAmount: amountFromEnv(process.env.STRIPE_PRICE_PARCOURS, STANDARD_AMOUNT),
  };
}

// Montant réel du prix Stripe : le tarif affiché suit toujours celui facturé.
async function priceAmountFromStripe(
  stripe: Stripe,
  priceId: string | null,
  fallback: number,
): Promise<number> {
  if (!priceId) return fallback;
  try {
    const price = await stripe.prices.retrieve(priceId);
    return price.unit_amount && price.unit_amount > 0 ? price.unit_amount : fallback;
  } catch {
    return fallback;
  }
}

export async function countEarlyBirdSales(stripe: Stripe): Promise<number> {
  let paid = 0;
  let startingAfter: string | undefined;

  for (let page = 0; page < 10; page++) {
    const params: Stripe.Checkout.SessionListParams = { limit: 100 };
    if (startingAfter) params.starting_after = startingAfter;

    const sessions = await stripe.checkout.sessions.list(params);
    for (const session of sessions.data) {
      if (session.metadata?.offer === 'parcours-early' && session.payment_status === 'paid') {
        paid += 1;
      }
    }

    if (!sessions.has_more || sessions.data.length === 0) break;
    startingAfter = sessions.data[sessions.data.length - 1].id;
  }

  return paid;
}

export function buildParcoursOffer(
  earlySales: number,
  amounts: ParcoursAmounts = parcoursAmounts(),
): ParcoursOffer {
  const remaining = Math.max(0, EARLY_BIRD_LIMIT - earlySales);
  const earlyBird = remaining > 0;
  const { earlyAmount, standardAmount } = amounts;

  return {
    earlyBird,
    remaining,
    limit: EARLY_BIRD_LIMIT,
    earlyAmount,
    standardAmount,
    amount: earlyBird ? earlyAmount : standardAmount,
  };
}

// Échoue si Stripe est injoignable : à réserver à l'API de paiement, qui doit
// renvoyer une erreur plutôt que vendre au mauvais prix.
export async function getParcoursOffer(): Promise<ParcoursOffer> {
  const stripe = getStripe();
  const priceIds = parcoursPriceIds();
  const envAmounts = parcoursAmounts();
  const [earlySales, earlyAmount, standardAmount] = await Promise.all([
    countEarlyBirdSales(stripe),
    priceAmountFromStripe(stripe, priceIds.early, envAmounts.earlyAmount),
    priceAmountFromStripe(stripe, priceIds.standard, envAmounts.standardAmount),
  ]);
  return buildParcoursOffer(earlySales, { earlyAmount, standardAmount });
}

// Version tolérante pour les pages : si Stripe est indisponible (ou pendant
// le build), on affiche le tarif early bird par défaut. Sans risque : le
// paiement recalcule toujours le vrai montant côté API.
export async function getParcoursOfferSafe(): Promise<ParcoursOffer> {
  try {
    return await getParcoursOffer();
  } catch {
    return buildParcoursOffer(0);
  }
}

// 4900 → « 49 € »
export function formatEuros(cents: number): string {
  return `${Math.round(cents / 100)} €`;
}