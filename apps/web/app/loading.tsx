import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCardSkeleton } from "@/components/ProductCardSkeleton";

export default function HomeLoading() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero skeleton */}
      <section className="relative overflow-hidden bg-hero-gradient">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 animate-pulse">
          <div className="max-w-2xl">
            <div className="h-3 bg-deep-gray/10 rounded w-32 mb-4" />
            <div className="h-10 bg-deep-gray/10 rounded w-3/4 mb-3" />
            <div className="h-10 bg-deep-gray/10 rounded w-1/2 mb-6" />
            <div className="h-4 bg-deep-gray/10 rounded w-full mb-2" />
            <div className="h-4 bg-deep-gray/10 rounded w-5/6 mb-8" />
            <div className="flex gap-4">
              <div className="h-10 w-36 bg-deep-gray/15 rounded" />
              <div className="h-10 w-28 bg-deep-gray/10 rounded" />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products skeleton */}
      <section className="bg-gray-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10 animate-pulse">
            <div>
              <div className="h-6 bg-gray-300 rounded w-40 mb-2" />
              <div className="h-3 bg-gray-200 rounded w-32" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Why Amahoro skeleton */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center animate-pulse">
          <div>
            <div className="h-3 bg-gray-200 rounded w-24 mb-3" />
            <div className="h-8 bg-gray-200 rounded w-3/4 mb-2" />
            <div className="h-8 bg-gray-200 rounded w-2/3 mb-6" />
            <div className="space-y-2 mb-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-4 bg-gray-100 rounded w-full" />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card-dark p-6 flex flex-col items-center animate-pulse">
                <div className="h-8 w-16 bg-gray-200 rounded mb-2" />
                <div className="h-3 w-24 bg-gray-100 rounded" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
