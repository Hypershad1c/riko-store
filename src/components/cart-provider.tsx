"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";

export type CartItem = { productId: string; slug: string; name: string; price: number; deliveryDays: number; imageUrl: string | null; quantity: number };
type Snapshot = { items: CartItem[]; ready: boolean };
type CartContextType = Snapshot & { addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void; setQuantity: (productId: string, quantity: number) => void; removeItem: (productId: string) => void; clear: () => void; count: number; subtotal: number };
const CartContext = createContext<CartContextType | null>(null);
const STORAGE_KEY = "digital-studio-cart-v1";
const serverSnapshot: Snapshot = { items: [], ready: false };
let snapshot = serverSnapshot;
const listeners = new Set<() => void>();

function readCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter(isCartItem).slice(0, 20) : [];
  } catch { return []; }
}
function persist(items: CartItem[]) {
  snapshot = { items, ready: true };
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* Keep the current in-memory cart if storage is unavailable. */ }
  listeners.forEach((listener) => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!snapshot.ready) {
    snapshot = { items: readCart(), ready: true };
    queueMicrotask(() => listeners.forEach((current) => current()));
  }
  return () => { listeners.delete(listener); };
}
const getSnapshot = () => snapshot;
const getServerSnapshot = () => serverSnapshot;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const value = useMemo<CartContextType>(() => ({
    ...state,
    addItem: (item, quantity = 1) => {
      const existing = snapshot.items.find((line) => line.productId === item.productId);
      const items = existing
        ? snapshot.items.map((line) => line.productId === item.productId ? { ...line, quantity: Math.min(20, line.quantity + quantity) } : line)
        : [...snapshot.items, { ...item, quantity: Math.max(1, Math.min(20, quantity)) }];
      persist(items.slice(0, 20));
    },
    setQuantity: (productId, quantity) => persist(quantity <= 0
      ? snapshot.items.filter((item) => item.productId !== productId)
      : snapshot.items.map((item) => item.productId === productId ? { ...item, quantity: Math.max(1, Math.min(20, Math.floor(quantity))) } : item)),
    removeItem: (productId) => persist(snapshot.items.filter((item) => item.productId !== productId)),
    clear: () => persist([]),
    count: state.items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: state.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  }), [state]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider.");
  return value;
}

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<CartItem>;
  return typeof item.productId === "string" && typeof item.name === "string" && typeof item.slug === "string" && typeof item.price === "number" && Number.isFinite(item.price) && Number.isInteger(item.quantity) && (item.quantity ?? 0) > 0;
}
