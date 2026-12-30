"use client";

import {
  useCallback,
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { AccountMode } from "@/components/organisms/client-area.types";
import {
  CLIENT_AREA_ACCOUNT_MODE_COOKIE,
  CLIENT_AREA_ACCOUNT_MODE_COOKIE_MAX_AGE,
} from "@/lib/client-area-account-mode";

type ClientAreaAccountModeContextValue = {
  accountMode: AccountMode;
  setAccountMode: (mode: AccountMode) => void;
};

const ClientAreaAccountModeContext =
  createContext<ClientAreaAccountModeContextValue | null>(null);

function persistClientAreaAccountMode(accountMode: AccountMode) {
  const secureAttribute =
    window.location.protocol === "https:" ? "; secure" : "";

  document.cookie =
    `${CLIENT_AREA_ACCOUNT_MODE_COOKIE}=${accountMode}; ` +
    `path=/; max-age=${CLIENT_AREA_ACCOUNT_MODE_COOKIE_MAX_AGE}; ` +
    `samesite=lax${secureAttribute}`;
}

type ClientAreaRegulerAccountModeProviderProps = {
  children: ReactNode;
  initialAccountMode: AccountMode;
  /**
   * Write the resolved mode to the cookie on mount. Turn off before login so the
   * placeholder Demo mode is not remembered and Real can open first after login.
   */
  persistOnMount?: boolean;
};

export function ClientAreaRegulerAccountModeProvider({
  children,
  initialAccountMode,
  persistOnMount = true,
}: ClientAreaRegulerAccountModeProviderProps) {
  const [accountMode, setAccountMode] =
    useState<AccountMode>(initialAccountMode);
  const selectAccountMode = useCallback((mode: AccountMode) => {
    persistClientAreaAccountMode(mode);
    setAccountMode(mode);
  }, []);

  useEffect(() => {
    if (persistOnMount) {
      persistClientAreaAccountMode(accountMode);
    }
  }, [accountMode, persistOnMount]);

  return (
    <ClientAreaAccountModeContext.Provider
      value={{ accountMode, setAccountMode: selectAccountMode }}
    >
      {children}
    </ClientAreaAccountModeContext.Provider>
  );
}

export function useClientAreaAccountMode() {
  const context = useContext(ClientAreaAccountModeContext);

  if (context === null) {
    throw new Error(
      "useClientAreaAccountMode must be used within ClientAreaRegulerAccountModeProvider",
    );
  }

  return context;
}
