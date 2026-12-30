"use client";

import { useClientAreaCustomerProfile } from "@/components/providers/ClientAreaRegulerProfileProvider";

/** Uses the single profile request owned by ClientAreaRegulerProfileProvider. */
export function useCustomerProfile() {
  return useClientAreaCustomerProfile();
}
