"use client";

import { useSyncExternalStore } from "react";

import {
  LIVE_QUOTE_SOCKET_URL,
  type LiveQuotePayload,
} from "@/lib/live-quotes";

/**
 * Live prices straight from NEXT_PUBLIC_LIVE_QUOTE_SOCKET_URL (the same public
 * price feed the website uses). It is independent of the SAI account stream,
 * which can stall, so open-position P/L is measured against this feed.
 *
 * One shared socket for the whole page; the feed sends partial updates, so every
 * message is merged into the last known quotes. Subscribers are notified at most
 * every PUBLISH_INTERVAL_MS because the feed ticks many times a second.
 */
const EMPTY: LiveQuotePayload = {};
const PUBLISH_INTERVAL_MS = 250;
const MAX_RECONNECT_DELAY_MS = 10000;

const listeners = new Set<() => void>();
let latest: LiveQuotePayload = EMPTY;
let published: LiveQuotePayload = EMPTY;
let socket: WebSocket | null = null;
let reconnectTimer: number | null = null;
let publishTimer: number | null = null;
let attempts = 0;

function publish() {
  publishTimer = null;
  published = latest;
  listeners.forEach((listener) => listener());
}

function scheduleReconnect() {
  if (!listeners.size || reconnectTimer !== null) {
    return;
  }

  const delay = Math.min(MAX_RECONNECT_DELAY_MS, 1000 * 2 ** attempts);

  attempts += 1;
  reconnectTimer = window.setTimeout(() => {
    reconnectTimer = null;
    connect();
  }, delay);
}

function connect() {
  if (!listeners.size || socket) {
    return;
  }

  let current: WebSocket;

  try {
    current = new WebSocket(LIVE_QUOTE_SOCKET_URL);
  } catch {
    scheduleReconnect();
    return;
  }

  socket = current;
  current.onopen = () => {
    attempts = 0;
  };
  current.onmessage = (event: MessageEvent<unknown>) => {
    if (typeof event.data !== "string") {
      return;
    }

    try {
      const payload = JSON.parse(event.data) as unknown;

      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        return;
      }

      latest = { ...latest, ...(payload as LiveQuotePayload) };

      if (publishTimer === null) {
        publishTimer = window.setTimeout(publish, PUBLISH_INTERVAL_MS);
      }
    } catch {
      // The proxy greets with a plain-text line before the first JSON frame.
    }
  };
  current.onerror = () => current.close();
  current.onclose = () => {
    if (socket === current) {
      socket = null;
      scheduleReconnect();
    }
  };
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  if (listeners.size === 1) {
    connect();
  }

  return () => {
    listeners.delete(listener);

    if (listeners.size) {
      return;
    }

    if (reconnectTimer !== null) {
      window.clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }

    if (publishTimer !== null) {
      window.clearTimeout(publishTimer);
      publishTimer = null;
    }

    const closing = socket;

    socket = null;
    attempts = 0;
    closing?.close();
  };
}

export function useRoyalLiveQuotes(): LiveQuotePayload {
  return useSyncExternalStore(
    subscribe,
    () => published,
    () => EMPTY,
  );
}
