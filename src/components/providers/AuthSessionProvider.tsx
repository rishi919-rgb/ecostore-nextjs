"use client";

import { SessionProvider } from "next-auth/react";
import CartSyncManager from "./CartSyncManager";

export default function AuthSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <CartSyncManager />
      {children}
    </SessionProvider>
  );
}
