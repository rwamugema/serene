"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { ProductCardSkeleton } from "@/components/ProductCardSkeleton";
import { categories } from "@/lib/mock-data";
import { getPublicProducts, type Product } from "@/lib/api";

const priceRanges = [
  { label: "All prices", min: 0, max: Infinity },
  { label: "Under 200 FRW", min: 0, max: 200 },
  { label: "200 – 1,000 FRW", min: 200, max: 1000 },
  { label: "1,000 – 3,000 FRW", min: 1000, max: 3000 },
  { label: "Over 3,000 FRW", min: 3000, max: Infinity },
];

const sortOptions = [
  { label: "Default", value: "default" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Name A–Z", value: "name-asc" },
];

function ProductsPageSkeleton() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="bg-white border-b border-gray-200 animate-pulse">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-center">
          <div className="h-3 bg-gray-200 rounded w-16 mx-auto mb-2" />
          <div className="h-8 bg-gray-200 rounded w-40 mx-auto mb-2" />
          <div className="h-3 bg-gray-100 rounded w-24 mx-auto" />
        </div>
      </div>
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex gap-8">
          <aside className="hidden lg:block w-56 flex-shrink-0 animate-pulse">
            <div className="space-y-8">
              <div>
                <div className="h-3 bg-gray-200 rounded w-20 mb-4" />
                <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-8 bg-gray-100 rounded" />
                  ))}
                </div>
              </div>
              <div>
                <div className="h-3 bg-gray-200 rounded w-24 mb-4" />
                <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-8 bg-gray-100 rounded" />
                  ))}
                </div>
              </div>
            </div>
          </aside>
          <div className="flex-1 min-w-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsPageSkeleton />}>
      <ProductsInner />
    </Suspense>
  );
}

function ProductsInner() {
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get("category") ?? "All";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(urlCategory);
  const [priceRange, setPriceRange] = useState(0);
  const [sort, setSort] = useState("default");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    getPublicProducts().then((data) => {
      setProducts(data);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    let list = [...products];
    if (selectedCategory !== "All") {
      list = list.filter((p) => p.category === selectedCategory);
    }
    const range = priceRanges[priceRange];
    list = list.filter((p) => p.price >= range.min && p.price <= range.max);
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sort === "name-asc") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, selectedCategory, priceRange, sort]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Page header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-center">
          <p className="text-deep-gray/50 text-xs font-medium tracking-[0.2em] uppercase mb-2">
            Catalogue
          </p>
          <h1 className="font-serif text-3xl md:text-4xl text-deep-gray">
            Our Products
          </h1>
          <p className="text-deep-gray/50 mt-2 text-sm">
            {loading ? "Loading…" : `${filtered.length} item${filtered.length !== 1 ? "s" : ""} found`}
          </p>
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex gap-8">
          {/* Sidebar */}
          <aside
            className={`${
              sidebarOpen ? "block" : "hidden"
            } lg:block w-56 flex-shrink-0`}
          >
            <div className="sticky top-24 space-y-8">
              {/* Category filter */}
              <div>
                <h3 className="font-serif text-deep-gray text-sm uppercase tracking-widest mb-4">
                  Category
                </h3>
                <ul className="space-y-1">
                  <li>
                    <button
                      onClick={() => setSelectedCategory("All")}
                      className={`w-full text-left text-sm px-3 py-2 rounded transition-colors ${
                        selectedCategory === "All"
                          ? "text-deep-gray bg-deep-gray/10"
                          : "text-deep-gray/60 hover:text-deep-gray hover:bg-deep-gray/5"
                      }`}
                    >
                      All Categories
                    </button>
                  </li>
                  {categories.map((cat) => (
                    <li key={cat.name}>
                      <button
                        onClick={() => setSelectedCategory(cat.name)}
                        className={`w-full text-left text-sm px-3 py-2 rounded transition-colors flex justify-between items-center ${
                          selectedCategory === cat.name
                            ? "text-deep-gray bg-deep-gray/10"
                            : "text-deep-gray/60 hover:text-deep-gray hover:bg-deep-gray/5"
                        }`}
                      >
                        <span>{cat.name}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Price filter */}
              <div>
                <h3 className="font-serif text-deep-gray text-sm uppercase tracking-widest mb-4">
                  Price Range
                </h3>
                <ul className="space-y-1">
                  {priceRanges.map((range, i) => (
                    <li key={range.label}>
                      <button
                        onClick={() => setPriceRange(i)}
                        className={`w-full text-left text-sm px-3 py-2 rounded transition-colors ${
                          priceRange === i
                            ? "text-deep-gray bg-deep-gray/10"
                            : "text-deep-gray/60 hover:text-deep-gray hover:bg-deep-gray/5"
                        }`}
                      >
                        {range.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Reset */}
              <button
                onClick={() => {
                  setSelectedCategory("All");
                  setPriceRange(0);
                  setSort("default");
                }}
                className="text-deep-gray/50 hover:text-deep-gray text-xs transition-colors"
              >
                Clear all filters
              </button>
            </div>
          </aside>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-6 gap-4">
              <button
                className="lg:hidden flex items-center gap-2 text-deep-gray/70 hover:text-deep-gray text-sm border border-gray-200 rounded px-3 py-2 transition-colors"
                onClick={() => setSidebarOpen((v) => !v)}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
                </svg>
                Filters
              </button>
              <div className="ml-auto flex items-center gap-2">
                <label htmlFor="sort" className="text-deep-gray/50 text-sm whitespace-nowrap">
                  Sort by
                </label>
                <select
                  id="sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="bg-white text-deep-gray text-sm border border-gray-200 rounded px-3 py-2 focus:outline-none focus:border-deep-gray transition-colors"
                >
                  {sortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Loading */}
            {loading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            )}

            {/* Grid */}
            {!loading && filtered.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {!loading && filtered.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <span className="text-5xl mb-4 opacity-20" aria-hidden="true">🔍</span>
                <p className="font-serif text-deep-gray/50 text-lg">No products found</p>
                <p className="text-deep-gray/30 text-sm mt-1">
                  Try adjusting your filters
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
