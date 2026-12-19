'use client';
import { createContext, useContext } from 'react';

// Contexte de session partagé par la sidebar et la barre mobile.
// `hasFullAccess` est calculé côté serveur (layout) et permet aux menus
// d'afficher un cadenas sur les onglets réservés à l'achat du parcours.
const Ctx = createContext<{
  username: string | null;
  userId: string | null;
  hasFullAccess: boolean;
}>({ username: null, userId: null, hasFullAccess: false });

export function SessionProvider({
  children,
  username,
  userId,
  hasFullAccess,
}: {
  children: React.ReactNode;
  username?: string | null;
  userId?: string | null;
  hasFullAccess?: boolean;
}) {
  return (
    <Ctx.Provider
      value={{ username: username ?? null, userId: userId ?? null, hasFullAccess: hasFullAccess === true }}
    >
      {children}
    </Ctx.Provider>
  );
}
export const useSession = () => useContext(Ctx);