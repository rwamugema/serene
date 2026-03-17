"use client";

import { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/lib/api";
import { useCart } from "@/lib/cart-context";

function categoryIcon(category: string) {
  if (category === "Caskets") return "⬛";
  if (category === "Flowers") return "🌸";
  return "✦";
}

export default function ProductDetailClient({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [measurements, setMeasurements] = useState<Record<string, string>>({});
  const [customRequest, setCustomRequest] = useState("");
  const [configError, setConfigError] = useState("");

  const handleAddToCart = () => {
    setConfigError("");

    if (product.hasVariants && !selectedVariant) {
      setConfigError("Please select a variant before adding to cart.");
      return;
    }
    if (product.requiresMeasurements) {
      const missing = product.measurementLabels.filter(
        (label) => !measurements[label]?.trim()
      );
      if (missing.length > 0) {
        setConfigError(`Please fill in all measurements: ${missing.join(", ")}`);
        return;
      }
    }

    addToCart(product, {
      selectedVariant: selectedVariant ?? undefined,
      measurements: product.requiresMeasurements ? measurements : undefined,
      customRequest: customRequest.trim() || undefined,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {/* Breadcrumb */}
        <nav
          className="flex items-center gap-2 text-xs text-deep-gray/40 mb-8"
          aria-label="Breadcrumb"
        >
          <Link href="/" className="hover:text-deep-gray transition-colors">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/products" className="hover:text-deep-gray transition-colors">
            Products
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/products?category=${product.category}`}
            className="hover:text-deep-gray transition-colors"
          >
            {product.category}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-deep-gray/70">{product.name}</span>
        </nav>

        {/* Product section */}
        <div className="grid md:grid-cols-2 gap-12 mb-20">
          {/* Image */}
          <div className="rounded-xl overflow-hidden bg-white border border-gray-200">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="w-full aspect-square object-cover"
              />
            ) : (
              <div className="aspect-square flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                <span className="text-8xl opacity-10" aria-hidden="true">
                  {categoryIcon(product.category)}
                </span>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <span className="inline-block text-deep-gray/60 text-xs font-medium tracking-widest uppercase mb-3">
              {product.category}
            </span>
            <h1 className="font-serif text-3xl md:text-4xl text-deep-gray mb-1">
              {product.name}
            </h1>
            {product.vendorName && (
              <p className="text-deep-gray/40 text-sm mb-4">by {product.vendorName}</p>
            )}
            <p className="font-serif text-3xl text-deep-gray mb-4">
              {product.price > 0 ? `${product.price.toLocaleString()} FRW` : "Price on request"}
            </p>

            {product.description && (
              <p className="text-deep-gray/60 leading-relaxed mb-6">
                {product.description}
              </p>
            )}

            {/* Variants — selectable */}
            {product.hasVariants && product.variants.length > 0 && (
              <div className="mb-5">
                <h3 className="text-deep-gray text-xs font-semibold uppercase tracking-widest mb-2">
                  Select Variant <span className="text-gentle-red">*</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        setSelectedVariant(v);
                        setConfigError("");
                      }}
                      className={`text-sm border rounded px-3 py-1 transition-colors ${
                        selectedVariant === v
                          ? "bg-deep-gray text-soft-white border-deep-gray"
                          : "text-deep-gray border-gray-300 hover:border-deep-gray"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Measurements — inputs */}
            {product.requiresMeasurements && product.measurementLabels.length > 0 && (
              <div className="mb-5">
                <h3 className="text-deep-gray text-xs font-semibold uppercase tracking-widest mb-2">
                  Measurements <span className="text-gentle-red">*</span>
                </h3>
                <div className="space-y-3">
                  {product.measurementLabels.map((label) => (
                    <div key={label}>
                      <label className="block text-deep-gray/60 text-xs mb-1 uppercase tracking-wide">
                        {label}
                      </label>
                      <input
                        type="text"
                        value={measurements[label] ?? ""}
                        onChange={(e) => {
                          setMeasurements((prev) => ({ ...prev, [label]: e.target.value }));
                          setConfigError("");
                        }}
                        placeholder={`Enter ${label.toLowerCase()}`}
                        className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-deep-gray text-sm placeholder-deep-gray/20 focus:outline-none focus:border-deep-gray transition-colors"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Custom request */}
            {product.allowCustomRequests && (
              <div className="mb-5">
                <label className="block text-deep-gray/60 text-xs mb-1.5 uppercase tracking-wide">
                  Custom Request (optional)
                </label>
                <textarea
                  value={customRequest}
                  onChange={(e) => setCustomRequest(e.target.value)}
                  rows={3}
                  placeholder="Describe any specific requirements or customisations..."
                  className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-deep-gray text-sm placeholder-deep-gray/20 focus:outline-none focus:border-deep-gray transition-colors resize-none"
                />
              </div>
            )}

            {/* Validation error */}
            {configError && (
              <p className="text-gentle-red text-sm mb-4">{configError}</p>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 mt-auto">
              <button
                onClick={handleAddToCart}
                className={`flex-1 flex items-center justify-center gap-2 font-semibold px-6 py-3.5 rounded transition-all duration-200 shadow-md ${
                  added
                    ? "bg-green-700 text-white"
                    : "bg-deep-gray hover:bg-charcoal text-soft-white"
                }`}
              >
                {added ? (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                    Added to Cart
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                    </svg>
                    Add to Cart
                  </>
                )}
              </button>
              <Link
                href="/cart"
                className="flex-1 btn-outline-gold flex items-center justify-center"
              >
                View Cart
              </Link>
            </div>

            {/* Guarantees */}
            <div className="grid grid-cols-2 gap-3 mt-6">
              {[
                { icon: "🚚", text: "Free delivery" },
                { icon: "🛡", text: "Quality assured" },
                { icon: "🤝", text: "Expert support" },
                { icon: "↩", text: "Easy returns" },
              ].map((g) => (
                <div key={g.text} className="flex items-center gap-2 text-deep-gray/50 text-xs">
                  <span aria-hidden="true">{g.icon}</span>
                  {g.text}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <section>
            <h2 className="font-serif text-2xl text-deep-gray mb-6">
              More from {product.category}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
