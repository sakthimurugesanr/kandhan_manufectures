'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { resolveBagItem, products, type Category, type DeliveryDetails, type Order } from '@/lib/store-data';

type Panel = 'search' | 'bag' | 'favorites' | 'menu' | 'checkout' | 'confirmation' | 'bulk' | null;
type Store = {
  panel: Panel;
  setPanel: (panel: Panel) => void;
  category: Category | null;
  expanded: boolean;
  openProduct: (id: string) => void;
  bulkProductId: string | null;
  openBulkOrder: (id: string) => void;
  styleRequest: { id: number; name: string } | null;
  requestStyle: (name: string) => void;
  browse: (category?: Category | null) => void;
  resetBrowse: () => void;
  bag: Record<string, number>;
  changeQuantity: (key: string, amount: number) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  order: Order | null;
  placeOrder: (delivery: DeliveryDetails, requestId: string) => Promise<void>;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [panel, setPanel] = useState<Panel>(null);
  const [bulkProductId, setBulkProductId] = useState<string | null>(null);
  const [styleRequest, setStyleRequest] = useState<{ id: number; name: string } | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [bag, setBag] = useState<Record<string, number>>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [order, setOrder] = useState<Order | null>(null);
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const pendingBrowse = useRef(false);

  useEffect(() => {
    if (pathname === '/' && pendingBrowse.current) {
      pendingBrowse.current = false;
      requestAnimationFrame(() => document.getElementById('arrivals')?.scrollIntoView({ behavior: 'smooth' }));
    }
  }, [pathname]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('thread-district-store') || '{}');
      const validIds = new Set(products.map((product) => product.id));
      if (saved.bag && typeof saved.bag === 'object') {
        setBag(Object.fromEntries(Object.entries(saved.bag).filter(([key, qty]) =>
          resolveBagItem(key) && typeof qty === 'number' && Number.isInteger(qty) && qty > 0 && qty <= 99,
        )) as Record<string, number>);
      }
      if (Array.isArray(saved.favorites)) setFavorites(saved.favorites.filter((id: string) => validIds.has(id)));
    } catch { /* Storage may be unavailable. */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem('thread-district-store', JSON.stringify({ bag, favorites })); } catch { /* Storage may be disabled. */ }
  }, [bag, favorites, ready]);

  function browse(nextCategory: Category | null = null) {
    setCategory(nextCategory);
    setExpanded(true);
    setPanel(null);
    if (pathname !== '/') {
      pendingBrowse.current = true;
      router.push('/', { scroll: false });
    } else {
      requestAnimationFrame(() => document.getElementById('arrivals')?.scrollIntoView({ behavior: 'smooth' }));
    }
  }

  function changeQuantity(key: string, amount: number) {
    if (!resolveBagItem(key)) return;
    setBag((current) => {
      const next = { ...current };
      const quantity = Math.min(99, (next[key] || 0) + amount);
      if (quantity <= 0) delete next[key];
      else next[key] = quantity;
      return next;
    });
  }

  function resetBrowse() {
    setCategory(null);
    setExpanded(false);
    setPanel(null);
  }

  function toggleFavorite(id: string) {
    setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function openProduct(id: string) {
    if (!products.some((product) => product.id === id)) return;
    setPanel(null);
    router.push(`/products/${id}`);
  }

  function openBulkOrder(id: string) {
    if (!products.some((product) => product.id === id)) return;
    setBulkProductId(id);
    setPanel('bulk');
  }

  function requestStyle(name: string) {
    setStyleRequest((previous) => ({ id: (previous?.id ?? 0) + 1, name }));
    setPanel(null);
    requestAnimationFrame(() => document.getElementById('request')?.scrollIntoView({ behavior: 'smooth' }));
  }

  async function placeOrder(delivery: DeliveryDetails, requestId: string) {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: bag, delivery, requestId }),
    });
    if (!response.ok) {
      const result = await response.json().catch(() => null);
      throw new Error(result?.error || 'Unable to place your order. Please try again.');
    }
    const result: Order = await response.json();
    setOrder(result);
    setBag({});
    setPanel('confirmation');
  }

  return <StoreContext.Provider value={{ panel, setPanel, category, expanded, openProduct, bulkProductId, openBulkOrder, styleRequest, requestStyle, browse, resetBrowse, bag, changeQuantity, favorites, toggleFavorite, order, placeOrder }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used within StoreProvider');
  return store;
}
