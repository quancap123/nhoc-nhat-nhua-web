"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export interface CartItem {
  key: string; // productId + variantId + paymentOption
  productId: string;
  slug: string;
  name: string;
  image: string;
  brandName?: string;
  variantId?: string | null;
  variantName?: string | null;
  saleType: "IN_STOCK" | "PRE_ORDER";
  paymentOption: "DEPOSIT" | "FULL";
  releaseDate?: string | null;
  unitPriceVnd: number;
  unitDepositVnd: number;
  quantity: number;
  maxQty: number;
}

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<CartItem, "key">) => void;
  removeItem: (key: string) => void;
  updateQty: (key: string, qty: number) => void;
  togglePaymentOption: (key: string, option: "DEPOSIT" | "FULL") => void;
  clearCart: () => void;
  totalCount: number;
  subtotalVnd: number;
  immediateDueVnd: number;
  remainingLaterVnd: number;
  hasPreOrder: boolean;
  hasInStock: boolean;
}

const STORAGE_KEY = "nnn_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore invalid storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items, hydrated]);

  const addItem = (incoming: Omit<CartItem, "key">) => {
    const key = `${incoming.productId}::${incoming.variantId || "default"}::${incoming.paymentOption}`;
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: Math.min(next[idx].maxQty, next[idx].quantity + incoming.quantity),
        };
        return next;
      }
      return [...prev, { ...incoming, key }];
    });
    setIsDrawerOpen(true);
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  };

  const updateQty = (key: string, qty: number) => {
    if (qty <= 0) {
      removeItem(key);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(i.maxQty, qty) } : i))
    );
  };

  const togglePaymentOption = (key: string, option: "DEPOSIT" | "FULL") => {
    setItems((prev) =>
      prev.map((i) => {
        if (i.key !== key || i.saleType !== "PRE_ORDER") return i;
        return {
          ...i,
          paymentOption: option,
        };
      })
    );
  };

  const clearCart = () => setItems([]);

  const summary = useMemo(() => {
    const totalCount = items.reduce((s, i) => s + i.quantity, 0);
    const subtotalVnd = items.reduce((s, i) => s + i.unitPriceVnd * i.quantity, 0);
    const immediateDueVnd = items.reduce((s, i) => {
      const duePerUnit =
        i.saleType === "PRE_ORDER" && i.paymentOption === "DEPOSIT"
          ? i.unitDepositVnd
          : i.unitPriceVnd;
      return s + duePerUnit * i.quantity;
    }, 0);
    const remainingLaterVnd = Math.max(0, subtotalVnd - immediateDueVnd);
    const hasPreOrder = items.some((i) => i.saleType === "PRE_ORDER");
    const hasInStock = items.some((i) => i.saleType === "IN_STOCK");
    return {
      totalCount,
      subtotalVnd,
      immediateDueVnd,
      remainingLaterVnd,
      hasPreOrder,
      hasInStock,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addItem,
        removeItem,
        updateQty,
        togglePaymentOption,
        clearCart,
        ...summary,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
