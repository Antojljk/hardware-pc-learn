import { LandingRoot } from '@/components/landing';

// Le prix early bird est lu en direct (Stripe) : on rafraîchit la page
// toutes les 60 secondes pour que le tarif affiché reste exact.
export const revalidate = 60;

export default function HomePage() {
  return <LandingRoot />;
}
