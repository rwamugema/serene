"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import type { Product } from "@/lib/api";

interface ProductCardProps {
  product: Product;
}

function categoryIcon(category: string) {
  if (category === "Caskets") return "⬛";
  if (category === "Flowers") return "🌸";
  return "✦";
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const router = useRouter();
  const needsConfig = product.hasVariants || product.requiresMeasurements;

  const handleButtonClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (needsConfig) {
      router.push(`/products/${product.id}`);
    } else {
      addToCart(product);
    }
  };

  return (
    <Link href={`/products/${product.id}`} className="group block">
      <div className="card-dark p-0 rounded-lg overflow-hidden flex flex-col h-full">
        {/* Image */}
        <div className="relative h-48 bg-gray-100 overflow-hidden shrink-0">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-200 flex flex-col items-center justify-center gap-2">
              <span className="text-4xl opacity-30">
                {categoryIcon(product.category)}
              </span>
              <span className="text-xs text-deep-gray/30 font-medium tracking-wide uppercase">
                {product.category}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          {/* Category badge */}
          <span className="absolute top-3 left-3 bg-white/90 text-deep-gray text-xs font-medium px-2 py-1 rounded border border-gray-200/80">
            {product.category}
          </span>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1">
          <h3 className="font-serif text-deep-gray text-base mb-1 group-hover:text-charcoal transition-colors line-clamp-2">
            {product.name}
          </h3>
          {product.vendorName && (
            <p className="text-deep-gray/40 text-xs mb-1">by {product.vendorName}</p>
          )}
          <p className="text-deep-gray/50 text-xs leading-relaxed mb-4 line-clamp-2 flex-1">
            {product.description}
          </p>

          <div className="mt-auto">
            <p className="font-serif text-deep-gray text-lg font-semibold mb-3">
              {product.price > 0 ? `${product.price.toLocaleString()} FRW` : "Price on request"}
            </p>
            <button
              onClick={handleButtonClick}
              className="w-full flex items-center justify-center gap-1.5 bg-deep-gray hover:bg-charcoal text-soft-white text-xs font-semibold px-3 py-2.5 rounded transition-all duration-200 shadow hover:shadow-md active:scale-95"
              aria-label={needsConfig ? `Configure ${product.name}` : `Add ${product.name} to cart`}
            >
              {needsConfig ? (
                <>
                  Select Options →
                </>
              ) : (
                <>
                  <svg
                    className="w-3.5 h-3.5 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4.5v15m7.5-7.5h-15"
                    />
                  </svg>
                  Add to Cart
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
