import Link from "next/link";
import { Icon } from "@iconify/react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { categories, testimonials } from "@/lib/mock-data";
import { getPublicProducts } from "@/lib/api";

export default async function HomePage() {
  const allProducts = await getPublicProducts();
  const featuredProducts = allProducts.slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-hero-gradient">
        {/* Subtle background pattern */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, #2E2E2E 0, #2E2E2E 1px, transparent 0, transparent 50%)',
            backgroundSize: '20px 20px',
          }}
          aria-hidden="true"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <div className="max-w-2xl">
            <p className="text-deep-gray/60 text-sm font-medium tracking-[0.2em] uppercase mb-4">
              Compassionate Care
            </p>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-deep-gray leading-tight mb-6">
              Dignified Farewell{' '}
              <span className="text-charcoal font-bold">Services</span>
            </h1>
            <p className="text-deep-gray/70 text-lg md:text-xl leading-relaxed mb-8 max-w-xl">
              We provide thoughtfully crafted funeral products and services to
              help you honour your loved ones with grace, dignity, and enduring
              respect.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/products"
                className="btn-gold inline-flex items-center gap-2"
              >
                Browse Products
                <Icon
                  icon="mdi:arrow-right"
                  width={16}
                  height={16}
                  aria-hidden="true"
                />
              </Link>
              <Link href="/contact" className="btn-outline-gold inline-flex">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Featured Products ── */}
      <section className="bg-gray-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div className="shrink-0">
              <h2 className="section-title">Featured Products</h2>
              <p className="section-subtitle">Our most respected selections</p>
            </div>
            <div className="hidden sm:flex items-center gap-2 flex-wrap justify-end">
              <span className="text-deep-gray/40 text-xs font-medium tracking-wide uppercase shrink-0">
                Filter:
              </span>
              {categories.map((cat) => (
                <Link
                  key={cat.name}
                  href={`/products?category=${cat.name}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gray-300 bg-white hover:bg-deep-gray hover:text-soft-white hover:border-deep-gray text-deep-gray text-xs font-medium transition-colors"
                >
                  <Icon icon={cat.icon} width={13} height={13} aria-hidden="true" />
                  {cat.name}
                </Link>
              ))}
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 text-deep-gray/60 hover:text-deep-gray text-sm font-medium transition-colors ml-2 shrink-0"
              >
                View all
                <Icon icon="mdi:arrow-right" width={16} height={16} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="font-serif text-deep-gray/40 text-lg">
                No products available yet
              </p>
              <p className="text-deep-gray/30 text-sm mt-2">Check back soon</p>
            </div>
          )}

          <div className="text-center mt-10 sm:hidden">
            <Link href="/products" className="btn-outline-gold inline-flex">
              View all products
            </Link>
          </div>
        </div>
      </section>

      {/* ── Why Amahoro ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-deep-gray/60 text-sm font-medium tracking-[0.2em] uppercase mb-3">
              Our Promise
            </p>
            <h2 className="section-title mb-6">
              Caring for Families in Their Most Difficult Moments
            </h2>
            <p className="text-deep-gray/60 leading-relaxed mb-6">
              Amahoro was founded with a single purpose: to provide families
              with dignified, compassionate funeral services that honour the
              memory of those who have passed. We believe every farewell
              deserves to be beautiful.
            </p>
            <ul className="space-y-3">
              {[
                'Handpicked, high-quality products',
                'Compassionate guidance at every step',
                'Transparent, fair pricing',
                'Same-day delivery available',
              ].map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-3 text-deep-gray/70 text-sm"
                >
                  <span className="text-deep-gray/60 text-xs">✦</span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { value: '500+', label: 'Families Served' },
              { value: '60+', label: 'Products Available' },
              { value: '5★', label: 'Average Rating' },
              { value: '24/7', label: 'Support Available' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="card-dark p-6 flex flex-col items-center text-center"
              >
                <span className="font-serif text-3xl text-deep-gray mb-1">
                  {stat.value}
                </span>
                <span className="text-deep-gray/50 text-sm">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="bg-gray-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">Families We Have Served</h2>
            <p className="section-subtitle">Their words, our greatest honour</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="card-dark p-6">
                <div className="flex gap-1 mb-4" aria-label="5 stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Icon
                      key={i}
                      icon="mdi:star"
                      width={14}
                      height={14}
                      className="text-deep-gray"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="text-deep-gray/70 text-sm leading-relaxed mb-5 italic">
                  &ldquo;{t.text}&rdquo;
                </p>
                <div>
                  <p className="font-serif text-deep-gray text-sm">{t.name}</p>
                  <p className="text-deep-gray/50 text-xs">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-gradient-to-r from-deep-gray to-charcoal border border-deep-gray/20 rounded-2xl p-10 md:p-16 text-center">
          <h2 className="font-serif text-3xl md:text-4xl text-soft-white mb-4">
            Need Help Planning a Service?
          </h2>
          <p className="text-soft-white/60 mb-8 max-w-lg mx-auto">
            Our compassionate team is available around the clock to guide you
            through every detail with care and discretion.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/contact"
              className="bg-soft-white text-deep-gray font-semibold px-6 py-3 rounded hover:bg-white transition-colors shadow inline-flex items-center gap-2"
            >
              Contact Us
            </Link>
            <Link
              href="/products"
              className="border border-soft-white/50 text-soft-white font-semibold px-6 py-3 rounded hover:bg-soft-white/10 transition-colors inline-flex"
            >
              Browse Products
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
