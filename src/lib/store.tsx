'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { products, type Product } from '@/data/products';

export interface CartLine {
  id: string;
  qty: number;
}

export type Fulfilment = 'pickup' | 'delivery';

interface StoreValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  detail: Product | null;
  openDetail: (id: string) => void;
  closeDetail: () => void;
  fulfilment: Fulfilment;
  setFulfilment: (f: Fulfilment) => void;
  slot: string;
  setSlot: (s: string) => void;
  /** Last added product id (drives the cart button pulse). */
  lastAdded: { id: string; at: number } | null;
}

const StoreContext = createContext<StoreValue | null>(null);
const STORAGE_KEY = 'ember-cart-v1';

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [detail, setDetail] = useState<Product | null>(null);
  const [fulfilment, setFulfilment] = useState<Fulfilment>('pickup');
  const [slot, setSlot] = useState('ASAP');
  const [lastAdded, setLastAdded] = useState<StoreValue['lastAdded']>(null);

  // restore cart (per-viewer convenience)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartLine[];
        setLines(parsed.filter((l) => products.some((p) => p.id === l.id) && l.qty > 0));
      }
    } catch {
      /* storage unavailable */
    }
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* storage unavailable */
    }
  }, [lines]);

  const add = useCallback((id: string, qty = 1) => {
    setLines((ls) => {
      const found = ls.find((l) => l.id === id);
      if (found) return ls.map((l) => (l.id === id ? { ...l, qty: Math.min(20, l.qty + qty) } : l));
      return [...ls, { id, qty }];
    });
    setLastAdded({ id, at: Date.now() });
  }, []);
  const setQty = useCallback((id: string, qty: number) => {
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.id !== id) : ls.map((l) => (l.id === id ? { ...l, qty: Math.min(20, qty) } : l))));
  }, []);
  const remove = useCallback((id: string) => setLines((ls) => ls.filter((l) => l.id !== id)), []);
  const clear = useCallback(() => setLines([]), []);
  const openDetail = useCallback((id: string) => setDetail(products.find((p) => p.id === id) ?? null), []);
  const closeDetail = useCallback(() => setDetail(null), []);

  const value = useMemo<StoreValue>(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = lines.reduce((n, l) => n + (products.find((p) => p.id === l.id)?.price ?? 0) * l.qty, 0);
    return {
      lines, count, subtotal, add, setQty, remove, clear,
      cartOpen, setCartOpen, detail, openDetail, closeDetail,
      fulfilment, setFulfilment, slot, setSlot, lastAdded,
    };
  }, [lines, add, setQty, remove, clear, cartOpen, detail, openDetail, closeDetail, fulfilment, slot, lastAdded]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
