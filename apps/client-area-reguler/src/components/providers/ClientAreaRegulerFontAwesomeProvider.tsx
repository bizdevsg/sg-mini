"use client";

import "@/lib/fontawesome";

type ClientAreaRegulerFontAwesomeProviderProps = {
  children: React.ReactNode;
};

export function ClientAreaRegulerFontAwesomeProvider({
  children,
}: ClientAreaRegulerFontAwesomeProviderProps) {
  return <>{children}</>;
}
