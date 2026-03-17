"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useCart } from "@/lib/cart-context";

function CartSkeleton() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 animate-pulse">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="h-8 bg-gray-200 rounded w-40 mb-2" />
            <div className="h-3 bg-gray-100 rounded w-16" />
          </div>
          <div className="h-4 bg-gray-100 rounded w-20" />
        </div>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card-dark flex gap-4 p-4 rounded-lg">
                <div className="w-20 h-20 flex-shrink-0 rounded bg-gray-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                  <div className="h-3 bg-gray-100 rounded w-1/3" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                  <div className="h-4 bg-gray-200 rounded w-1/4" />
                </div>
                <div className="flex flex-col items-end gap-3">
                  <div className="w-4 h-4 bg-gray-200 rounded" />
                  <div className="h-7 w-20 bg-gray-100 rounded" />
                  <div className="h-3 w-16 bg-gray-100 rounded" />
                </div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-1">
            <div className="card-dark p-6 rounded-lg">
              <div className="h-6 bg-gray-200 rounded w-24 mb-5" />
              <div className="space-y-3 mb-5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex justify-between">
                    <div className="h-4 bg-gray-100 rounded w-20" />
                    <div className="h-4 bg-gray-100 rounded w-24" />
                  </div>
                ))}
                <div className="border-t border-gray-200 pt-3 flex justify-between">
                  <div className="h-5 bg-gray-200 rounded w-12" />
                  <div className="h-5 bg-gray-200 rounded w-28" />
                </div>
              </div>
              <div className="h-10 bg-gray-200 rounded w-full mb-3" />
              <div className="h-4 bg-gray-100 rounded w-32 mx-auto" />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function categoryIcon(category: string) {
  if (category === "Caskets") return "⬛";
  if (category === "Flowers") return "🌸";
  return "✦";
}

export default function CartPage() {
  const [mounted, setMounted] = useState(false);
  const { items, total, removeFromCart, updateQuantity, clearCart } = useCart();

  useEffect(() => { setMounted(true); }, []);

  if (!mounted) return <CartSkeleton />;

  const tax = total * 0.18;
  const grandTotal = total + tax;

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center py-24 text-center px-4">
          <span className="text-6xl mb-6 opacity-20" aria-hidden="true">🛒</span>
          <h1 className="font-serif text-3xl text-deep-gray mb-3">
            Your Cart is Empty
          </h1>
          <p className="text-deep-gray/50 mb-8 max-w-sm">
            Browse our catalogue to find dignified products for your loved one.
          </p>
          <Link href="/products" className="btn-gold inline-flex items-center gap-2">
            Browse Products
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-serif text-3xl md:text-4xl text-deep-gray">
              Your Cart
            </h1>
            <p className="text-deep-gray/40 text-sm mt-1">
              {items.length} item{items.length !== 1 ? "s" : ""}
            </p>
          </div>
          <button
            onClick={clearCart}
            className="text-gentle-red hover:text-red-600 text-sm transition-colors"
          >
            Clear cart
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Items list */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div key={item.cartKey} className="card-dark flex gap-4 p-4 rounded-lg">
                {/* Image placeholder */}
                <div className="w-20 h-20 flex-shrink-0 rounded bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <span className="text-2xl opacity-30" aria-hidden="true">
                    {categoryIcon(item.category)}
                  </span>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.id}`}
                    className="font-serif text-deep-gray text-sm hover:text-charcoal transition-colors line-clamp-1"
                  >
                    {item.name}
                  </Link>
                  <p className="text-deep-gray/40 text-xs mt-0.5">{item.category}</p>
                  {item.selectedVariant && (
                    <p className="text-deep-gray/60 text-xs mt-0.5">
                      Variant: <span className="font-medium">{item.selectedVariant}</span>
                    </p>
                  )}
                  {item.measurements && Object.keys(item.measurements).length > 0 && (
                    <p className="text-deep-gray/50 text-xs mt-0.5">
                      {Object.entries(item.measurements)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(" · ")}
                    </p>
                  )}
                  <p className="text-deep-gray font-semibold text-sm mt-1">
                    {item.price > 0 ? `${item.price.toLocaleString()} FRW` : "Price on request"}
                  </p>
                </div>

                {/* Quantity + remove */}
                <div className="flex flex-col items-end gap-3">
                  <button
                    onClick={() => removeFromCart(item.cartKey)}
                    className="text-deep-gray/30 hover:text-gentle-red transition-colors"
                    aria-label={`Remove ${item.name}`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18 18 6M6 6l12 12" />
                    </svg>
                  </button>
                  <div className="flex items-center gap-2 border border-gray-200 rounded">
                    <button
                      onClick={() => updateQuantity(item.cartKey, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="w-7 h-7 flex items-center justify-center text-deep-gray/60 hover:text-deep-gray disabled:opacity-30 transition-colors"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="text-deep-gray text-sm w-5 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.cartKey, item.quantity + 1)}
                      className="w-7 h-7 flex items-center justify-center text-deep-gray/60 hover:text-deep-gray transition-colors"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <p className="text-deep-gray/60 text-xs">
                    {(item.price * item.quantity).toLocaleString()} FRW
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Order summary */}
          <div className="lg:col-span-1">
            <div className="card-dark p-6 rounded-lg sticky top-24">
              <h2 className="font-serif text-deep-gray text-xl mb-5">
                Summary
              </h2>

              <div className="space-y-3 text-sm mb-5">
                <div className="flex justify-between text-deep-gray/60">
                  <span>Subtotal</span>
                  <span>{total.toLocaleString()} FRW</span>
                </div>
                <div className="flex justify-between text-deep-gray/60">
                  <span>Tax (18%)</span>
                  <span>{tax.toFixed(2)} FRW</span>
                </div>
                <div className="flex justify-between text-deep-gray/60">
                  <span>Delivery</span>
                  <span className="text-green-600 text-xs">Free</span>
                </div>
                <div className="border-t border-gray-200 pt-3 flex justify-between font-semibold text-deep-gray">
                  <span className="font-serif">Total</span>
                  <span className="font-serif text-deep-gray text-lg">
                    {grandTotal.toFixed(2)} FRW
                  </span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="btn-gold w-full flex items-center justify-center gap-2 mb-3"
              >
                Proceed to Checkout
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.25 8.25 21 12m0 0-3.75 3.75M21 12H3" />
                </svg>
              </Link>

              <Link
                href="/products"
                className="text-deep-gray/60 hover:text-deep-gray text-sm flex items-center justify-center transition-colors"
              >
                ← Continue Shopping
              </Link>

              {/* Secure badge */}
              <div className="mt-5 pt-5 border-t border-gray-200 flex items-center justify-center gap-2 text-deep-gray/30 text-xs">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                </svg>
                Secure checkout — 256-bit SSL
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
