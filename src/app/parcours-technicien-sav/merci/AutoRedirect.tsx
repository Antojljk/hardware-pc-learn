'use client';

import { useEffect, useState } from 'react';

/**
 * Déclenche une navigation pleine page après quelques secondes.
 * On utilise `window.location` et non le routeur Next pour repartir d'un
 * rendu serveur à jour : le cache du routeur client pourrait sinon reservir
 * un état d'avant l'achat (plan FREE) et afficher les cadenas.
 */
export function AutoRedirect({ href, seconds = 4 }: { href: string; seconds?: number }) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    const started = Date.now();
    const interval = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - started) / 1000);
      setRemaining(Math.max(0, seconds - elapsed));
    }, 500);
    const timeout = window.setTimeout(() => {
      window.location.href = href;
    }, seconds * 1000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [href, seconds]);

  return (
    <p className="text-xs text-muted" role="status">
      Ouverture de tes cours dans {remaining} s…
    </p>
  );
}