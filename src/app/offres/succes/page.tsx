import { redirect } from 'next/navigation';

// Ancien retour de paiement PayPal : redirigé vers le parcours actuel.
export default function OffresSuccesPage() {
  redirect('/parcours-technicien-sav');
}