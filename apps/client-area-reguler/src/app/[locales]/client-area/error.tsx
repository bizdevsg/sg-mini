"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { ClientAreaRegulerFallbackScreen } from "@/components/organisms/ClientAreaRegulerFallbackScreen";
import { resolveFallbackLocaleFromPathname } from "@/lib/route-fallback";

export default function ClientAreaError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const pathname = usePathname();
  const locale = resolveFallbackLocaleFromPathname(pathname);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error(error);
    }
  }, [error]);

  return (
    <ClientAreaRegulerFallbackScreen
      errorDigest={error.digest}
      locale={locale}
      mode="error"
      onRetry={retry}
    />
  );
}
