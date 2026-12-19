import Link from 'next/link';
import { MobileNav } from './MobileNav';
import { NavScroll } from './NavScroll';

/**
 * Barre de navigation principale de la landing.
 * Server Component — le menu mobile et l'effet scroll sont délégués
 * à <MobileNav /> et <NavScroll /> (client components).
 *
 * - Backdrop blur + bordure subtile dès qu'on scrolle (via NavScroll)
 * - Logo wordmark avec petite "led" qui pulse
 * - Liens centraux avec underline animé au hover
 * - CTA premium à droite
 */
export function NavBar() {
  return (
    <>
      <NavScroll />
      <nav className="l-m-nav" data-section="navigation" aria-label="Navigation principale">
        <Link href="/" className="l-logo">
          <span className="l-logo-led" aria-hidden="true" />
          <span className="l-logo-text">HardPC</span>
        </Link>

        <ul id="l-nav-links" className="l-nav-links">
          <li>
            <Link href="/parcours-technicien-sav" className="l-nav-link">
              <span>Le parcours</span>
            </Link>
          </li>
          <li>
            <Link href="/cours" className="l-nav-link">
              <span>Cours gratuits</span>
            </Link>
          </li>
          <li>
            <Link href="/glossaire" className="l-nav-link">
              <span>Glossaire</span>
            </Link>
          </li>
          <li>
            <Link href="/contact" className="l-nav-link">
              <span>Contact</span>
            </Link>
          </li>
        </ul>

        <div className="flex items-center gap-4">
          <Link href="/auth" className="text-sm font-medium hover:text-accent transition-colors">
            Se connecter
          </Link>
          <Link href="/parcours-technicien-sav#tarif" className="l-m-btn l-nav-cta">
            Acheter le parcours
          </Link>
        </div>

        <MobileNav />
      </nav>
    </>
  );
}
