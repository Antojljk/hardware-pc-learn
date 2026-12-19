import type Stripe from 'stripe';
import { getStripe } from './stripe';

// Offre du parcours « Technicien SAV » : un seul prix, early bird limité à
// 10 places payées. Source de vérité : les sessions Checkout réellement
// payées dans Stripe (aucune table en base, exact même si le webhook a du
// retard). Utilisé par l'API de paiement ET par les pages qui affichent le
// prix, pour qu'ils ne puissent jamais diverger.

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

// Un montant en centimes depuis l'env, sinon la valeur par défaut.
function amountFromEnv(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function parcoursAmounts(): { earlyAmount: number; standardAmount: number } {
  return {
    earlyAmount: amountFromEnv(process.env.STRIPE_PRICE_PARCOURS_EARLY, EARLY_BIRD_AMOUNT),
    standardAmount: amountFromEnv(process.env.STRIPE_PRICE_PARCOURS, STANDARD_AMOUNT),
  };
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

export function buildParcoursOffer(earlySales: number): ParcoursOffer {
  const remaining = Math.max(0, EARLY_BIRD_LIMIT - earlySales);
  const earlyBird = remaining > 0;
  const { earlyAmount, standardAmount } = parcoursAmounts();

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
  return buildParcoursOffer(await countEarlyBirdSales(stripe));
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