"use client";

import { useSyncExternalStore } from "react";
import { cartLineKey, restaurantId, restoreCart, type CartLine } from "./menu";

const storageKey = "miz-italiai-cart-v2";
const previousKey = "miz-italiai-cart-v1";
type CartState = { lines: CartLine[]; paidOrders: string[] };
const empty: CartState = { lines: [], paidOrders: [] };
const listeners = new Set<() => void>();
let state = empty;
let source: string | null | undefined;
let memoryOnly = false;

function snapshot() {
  if (memoryOnly) return state;
  try {
    const raw = window.localStorage.getItem(storageKey);
    const legacy = raw === null ? window.localStorage.getItem(previousKey) : null;
    const version = raw ?? (legacy !== null ? "legacy:" + legacy : null);
    if (version !== source) {
      source = version;
      let parsed: unknown;
      try { parsed = raw ? JSON.parse(raw) : null; } catch { parsed = null; }
      const stored = parsed && typeof parsed === "object" ? parsed as Partial<CartState> : null;
      state = {
        lines: restoreCart(raw ? JSON.stringify(stored?.lines ?? null) : legacy, restaurantId),
        paidOrders: Array.isArray(stored?.paidOrders)
          ? stored.paidOrders.filter((id) => typeof id === "string") : [],
      };
    }
  } catch {
    memoryOnly = true;
  }
  return state;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === previousKey || event.key === null) listener();
  }
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function update(change: (current: CartState) => CartState) {
  const write = () => {
    const current = snapshot();
    const next = change(current);
    if (next === current) return;
    state = next;
    if (!memoryOnly) {
      try {
        const raw = JSON.stringify(next);
        window.localStorage.setItem(storageKey, raw);
        source = raw;
      } catch {
        memoryOnly = true;
      }
    }
    listeners.forEach((listener) => listener());
  };
  if (navigator.locks) return navigator.locks.request(storageKey, write);
  write();
  return Promise.resolve();
}

export function useCart() {
  return useSyncExternalStore(subscribe, snapshot, () => empty).lines;
}

export function editCart(change: (lines: CartLine[]) => CartLine[]) {
  return update((current) => ({ ...current, lines: change(current.lines) }));
}

export function removeSubmittedItems(orderId: string, submitted: CartLine[]) {
  // Reuse the existing order ledger, including IDs cleared by the previous payment callback.
  const quantities = new Map<string, number>();
  for (const line of submitted) {
    const key = cartLineKey({ ...line, restaurantId });
    quantities.set(key, (quantities.get(key) ?? 0) + line.quantity);
  }
  return update((current) => {
    if (current.paidOrders.includes(orderId)) return current;
    const lines = current.lines.flatMap((line) => {
      const quantity = line.quantity - (quantities.get(cartLineKey(line)) ?? 0);
      return quantity > 0 ? [{ ...line, quantity }] : [];
    });
    return { lines, paidOrders: [...current.paidOrders, orderId] };
  });
}
