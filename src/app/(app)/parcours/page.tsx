import { redirect } from 'next/navigation';

// Un seul parcours est proposé : le catalogue de tracks génériques
// n'est plus navigable, tout pointe vers le programme Technicien SAV.
export default function TracksPage() {
  redirect('/parcours/technicien-sav');
}