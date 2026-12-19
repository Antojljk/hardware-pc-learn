import { redirect } from 'next/navigation';

// Ancienne page d'offres (abonnements) : le site ne vend plus qu'un seul
// produit, le parcours Technicien SAV. On redirige les anciens liens.
export default function OffresPage() {
  redirect('/parcours-technicien-sav');
}