import Link from "next/link";
import Image from "next/image";
import { Icon } from "@iconify/react";

export function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="flex-shrink-0 bg-white rounded-full p-0.5 shadow-sm">
                <Image src="/icon.png" alt="Amahoro logo" width={36} height={36} className="h-8 w-8" priority />
              </span>
              <span className="font-serif text-xl text-deep-gray tracking-wide">Amahoro</span>
            </div>
            <p className="text-deep-gray/60 text-sm leading-relaxed max-w-xs">
              Providing compassionate funeral products and services with dignity,
              care, and respect for every family we serve.
            </p>
          </div>

          {/* Products */}
          <div>
            <h3 className="font-serif text-deep-gray text-sm font-semibold uppercase tracking-widest mb-4">
              Products
            </h3>
            <ul className="space-y-2">
              {["Caskets", "Flowers"].map((cat) => (
                <li key={cat}>
                  <Link
                    href={`/products?category=${cat}`}
                    className="text-deep-gray/50 hover:text-deep-gray text-sm transition-colors"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-serif text-deep-gray text-sm font-semibold uppercase tracking-widest mb-4">
              Support
            </h3>
            <ul className="space-y-2">
              {[
                { label: "About Us", href: "/about" },
                { label: "Contact", href: "/contact" },
                { label: "Privacy Policy", href: "/privacy" },
                { label: "Terms of Service", href: "/terms" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-deep-gray/50 hover:text-deep-gray text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Contact strip */}
        <div className="border-t border-gray-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-6 text-deep-gray/40 text-sm">
            <span className="flex items-center gap-1.5">
              <Icon icon="mdi:phone-outline" width={16} height={16} aria-hidden="true" />
              +250 788 000 000
            </span>
            <span className="flex items-center gap-1.5">
              <Icon icon="mdi:email-outline" width={16} height={16} aria-hidden="true" />
              hello@amahoro.rw
            </span>
          </div>
          <p className="text-deep-gray/30 text-xs">
            © {new Date().getFullYear()} Amahoro. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
