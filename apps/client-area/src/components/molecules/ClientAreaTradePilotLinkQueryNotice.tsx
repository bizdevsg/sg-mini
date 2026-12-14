"use client";

import { useSearchParams } from "next/navigation";

import {
  ClientAreaTradePilotLinkNotice,
  type ClientAreaTradePilotLinkResult,
} from "@/components/molecules/ClientAreaTradePilotLinkNotice";
import type { AppMessages } from "@/locales";

const RESULTS: readonly ClientAreaTradePilotLinkResult[] = ["linked", "cancelled", "conflict", "invalid", "unavailable"];

/** Hasil penautan dari `?tp_link=` untuk tempat yang tidak menerima searchParams (layout). */
export function ClientAreaTradePilotLinkQueryNotice({
  copy,
}: {
  copy: AppMessages["clientArea"]["tradePilotPage"]["link"];
}) {
  const value = useSearchParams().get("tp_link");
  const result = RESULTS.find((item) => item === value);
  return result ? <ClientAreaTradePilotLinkNotice copy={copy} result={result} /> : null;
}
