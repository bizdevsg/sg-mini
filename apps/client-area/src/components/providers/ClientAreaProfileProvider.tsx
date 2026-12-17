"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { ClientAreaSessionProfile } from "@/lib/client-area-auth";
import { clientAreaFetch } from "@/lib/client-area-fetch";
import type { ClientAreaCustomerProfile } from "@/lib/client-area-profile.shared";

export type CustomerProfileState =
  | { status: "loading" }
  | { status: "ready"; profile: ClientAreaCustomerProfile }
  | { status: "unavailable" }
  | { status: "error" };

type ClientAreaProfileContextValue = {
  profile: ClientAreaSessionProfile;
  customerProfileState: CustomerProfileState;
  retryCustomerProfile: () => void;
  /** Object URL of the customer's profile photo, or null when there is none. */
  photoUrl: string | null;
};

const ClientAreaProfileContext =
  createContext<ClientAreaProfileContextValue | null>(null);

type ClientAreaProfileProviderProps = {
  children: ReactNode;
  profile: ClientAreaSessionProfile;
};

/**
 * Resolves the browser-safe customer profile once for the authenticated shell.
 * Topbar and account pages then share the same mapped data and token rotation.
 */
export function ClientAreaProfileProvider({
  children,
  profile: initialProfile,
}: ClientAreaProfileProviderProps) {
  const [attempt, setAttempt] = useState(0);
  const [profile, setProfile] =
    useState<ClientAreaSessionProfile>(initialProfile);
  const [customerProfileState, setCustomerProfileState] =
    useState<CustomerProfileState>({ status: "loading" });
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setCustomerProfileState({ status: "loading" });

      try {
        const response = await clientAreaFetch("/api/client-area/profile", {
          cache: "no-store",
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });

        if (response.status === 409 || response.status === 404) {
          setCustomerProfileState({ status: "unavailable" });
          return;
        }

        if (!response.ok) {
          setCustomerProfileState({ status: "error" });
          return;
        }

        const payload = (await response.json()) as {
          profile?: ClientAreaCustomerProfile;
        };
        const customerProfile = payload.profile;

        if (!customerProfile) {
          setCustomerProfileState({ status: "error" });
          return;
        }

        setProfile((current) => ({
          ...current,
          accountId: current.accountIds.real ?? customerProfile.accountId,
          displayName: customerProfile.displayName,
          email: customerProfile.email,
        }));
        setCustomerProfileState({ status: "ready", profile: customerProfile });
      } catch {
        if (!controller.signal.aborted) {
          setCustomerProfileState({ status: "error" });
        }
      }
    }

    void load();

    return () => controller.abort();
  }, [attempt]);

  const retryCustomerProfile = useCallback(
    () => setAttempt((current) => current + 1),
    [],
  );

  // The photo does not depend on the full customer profile: accounts whose
  // registration is incomplete get 409/404 there but can still have a photo.
  // Wait until the profile request has settled (any outcome) so the two calls
  // stay sequential through the shared request queue.
  const isProfileReady = customerProfileState.status !== "loading";

  // The photo is optional: any failure (404 = no photo, network, etc.) simply
  // leaves photoUrl null so the placeholder icon stays. Fetched through the
  // shared request queue so SGB token rotation is never raced.
  useEffect(() => {
    if (!isProfileReady) {
      return;
    }

    const controller = new AbortController();
    let objectUrl: string | null = null;

    async function loadPhoto() {
      try {
        const response = await clientAreaFetch("/api/client-area/profile/photo", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          return;
        }

        const blob = await response.blob();

        if (controller.signal.aborted || !blob.type.startsWith("image/")) {
          return;
        }

        objectUrl = URL.createObjectURL(blob);
        setPhotoUrl(objectUrl);
      } catch {
        // Keep the placeholder.
      }
    }

    void loadPhoto();

    return () => {
      controller.abort();

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
        setPhotoUrl(null);
      }
    };
  }, [isProfileReady, attempt]);

  return (
    <ClientAreaProfileContext.Provider
      value={{ profile, customerProfileState, retryCustomerProfile, photoUrl }}
    >
      {children}
    </ClientAreaProfileContext.Provider>
  );
}

export function useClientAreaProfile() {
  const context = useContext(ClientAreaProfileContext);

  if (context === null) {
    throw new Error(
      "useClientAreaProfile must be used within ClientAreaProfileProvider",
    );
  }

  return context.profile;
}

export function useClientAreaProfilePhoto(): string | null {
  const context = useContext(ClientAreaProfileContext);

  if (context === null) {
    throw new Error(
      "useClientAreaProfilePhoto must be used within ClientAreaProfileProvider",
    );
  }

  return context.photoUrl;
}

export function useClientAreaCustomerProfile() {
  const context = useContext(ClientAreaProfileContext);

  if (context === null) {
    throw new Error(
      "useClientAreaCustomerProfile must be used within ClientAreaProfileProvider",
    );
  }

  return {
    state: context.customerProfileState,
    retry: context.retryCustomerProfile,
  };
}
