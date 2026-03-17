"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import type { Product } from "./api";

export interface CartItem extends Product {
  quantity: number;
  cartKey: string;
  selectedVariant?: string;
  measurements?: Record<string, string>;
  customRequest?: string;
}

interface AddToCartOptions {
  selectedVariant?: string;
  measurements?: Record<string, string>;
  customRequest?: string;
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  total: number;
  addToCart: (product: Product, options?: AddToCartOptions) => void;
  removeFromCart: (cartKey: string) => void;
  updateQuantity: (cartKey: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("amahoro-cart");
      if (stored) setItems(JSON.parse(stored));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("amahoro-cart", JSON.stringify(items));
  }, [items]);

  const addToCart = useCallback((product: Product, options?: AddToCartOptions) => {
    const cartKey = `${product.id}:${options?.selectedVariant ?? ""}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === cartKey
            ? {
                ...i,
                quantity: i.quantity + 1,
                measurements: options?.measurements ?? i.measurements,
                customRequest: options?.customRequest ?? i.customRequest,
              }
            : i
        );
      }
      return [
        ...prev,
        {
          ...product,
          quantity: 1,
          cartKey,
          selectedVariant: options?.selectedVariant,
          measurements: options?.measurements,
          customRequest: options?.customRequest,
        },
      ];
    });
  }, []);

  const removeFromCart = useCallback((cartKey: string) => {
    setItems((prev) => prev.filter((i) => i.cartKey !== cartKey));
  }, []);

  const updateQuantity = useCallback((cartKey: string, quantity: number) => {
    if (quantity < 1) return;
    setItems((prev) =>
      prev.map((i) => (i.cartKey === cartKey ? { ...i, quantity } : i))
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, count, total, addToCart, removeFromCart, updateQuantity, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
