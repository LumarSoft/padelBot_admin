"use client";

import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("hashchange", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("hashchange", listener);
  };
}

const read = () => window.location.hash.slice(1);

/**
 * Puts the concept in the URL (`/anexo#matriz-de-yip`) so a reload or a shared link opens it.
 * It replaces the entry instead of adding one: Back leaves the annex, it doesn't walk it.
 */
export function goToConcept(id: string): void {
  window.history.replaceState(window.history.state, "", `#${id}`);
  listeners.forEach((listener) => listener());
}

/** The concept the URL names; empty on the server and when it names none. */
export function useAnnexLocation(): string {
  return useSyncExternalStore(subscribe, read, () => "");
}
