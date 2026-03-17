"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Icon } from "@iconify/react";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { count } = useCart();
  const { user, logout } = useAuth();

  // Close popover on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    }
    if (popoverOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [popoverOpen]);

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "";

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex-shrink-0 bg-white rounded-full p-0.5 shadow-sm">
              <Image src="/icon.png" alt="Amahoro logo" width={36} height={36} className="h-8 w-8" priority />
            </span>
            <span className="font-serif text-xl text-deep-gray tracking-wide">Amahoro</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium tracking-wide transition-colors ${
                  pathname === link.href
                    ? "text-deep-gray"
                    : "text-deep-gray/60 hover:text-deep-gray"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-4">
            {/* Cart */}
            <Link
              href="/cart"
              className="relative flex items-center gap-2 text-deep-gray/60 hover:text-deep-gray transition-colors"
              aria-label="Shopping cart"
            >
              <Icon icon="mdi:cart-outline" width={20} height={20} aria-hidden="true" />
              {count > 0 && (
                <span className="absolute -top-2 -right-2 bg-deep-gray text-soft-white text-xs font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {count > 9 ? "9+" : count}
                </span>
              )}
            </Link>

            {/* Auth */}
            {user ? (
              <div className="hidden sm:flex items-center gap-3">
                {(user.role === "ADMIN" || user.role === "VENDOR") && (
                  <Link
                    href={user.role === "ADMIN" ? "/dashboard/admin" : "/dashboard/vendor"}
                    className="text-sm text-deep-gray/60 hover:text-deep-gray transition-colors"
                  >
                    Dashboard
                  </Link>
                )}

                {/* Avatar with popover */}
                <div className="relative" ref={popoverRef}>
                  <button
                    onClick={() => setPopoverOpen((v) => !v)}
                    className="w-8 h-8 rounded-full bg-deep-gray text-soft-white text-xs font-semibold flex items-center justify-center hover:opacity-80 transition-opacity"
                    aria-label="User menu"
                    aria-expanded={popoverOpen}
                  >
                    {initials}
                  </button>

                  {popoverOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-sm font-medium text-deep-gray truncate">{user.name}</p>
                        <p className="text-xs text-deep-gray/50 capitalize">{user.email.toLowerCase()}</p>
                      </div>
                      <button
                        onClick={() => { setPopoverOpen(false); logout(); }}
                        className="w-full text-left px-4 py-2 text-sm text-deep-gray/60 hover:text-deep-gray hover:bg-gray-50 transition-colors"
                      >
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center gap-1 text-sm text-deep-gray/60 hover:text-deep-gray transition-colors"
              >
                Sign in
              </Link>
            )}

            {/* Mobile menu button */}
            <button
              className="md:hidden text-deep-gray/60 hover:text-deep-gray transition-colors"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              <Icon
                icon={menuOpen ? "mdi:close" : "mdi:menu"}
                width={24}
                height={24}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`block px-3 py-2 rounded text-sm font-medium transition-colors ${
                  pathname === link.href
                    ? "text-deep-gray bg-deep-gray/10"
                    : "text-deep-gray/60 hover:text-deep-gray hover:bg-deep-gray/5"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                {(user.role === "ADMIN" || user.role === "VENDOR") && (
                  <Link
                    href={user.role === "ADMIN" ? "/dashboard/admin" : "/dashboard/vendor"}
                    onClick={() => setMenuOpen(false)}
                    className="block px-3 py-2 rounded text-sm text-deep-gray/60 hover:text-deep-gray transition-colors"
                  >
                    Dashboard
                  </Link>
                )}
                <div className="px-3 py-2 border-t border-gray-100 mt-1">
                  <p className="text-xs text-deep-gray/50 mb-1 capitalize">{user.role.toLowerCase()}</p>
                  <p className="text-sm font-medium text-deep-gray truncate mb-2">{user.name}</p>
                  <button
                    onClick={() => { setMenuOpen(false); logout(); }}
                    className="text-sm text-deep-gray/60 hover:text-deep-gray transition-colors"
                  >
                    Sign out
                  </button>
                </div>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="block px-3 py-2 rounded text-sm text-deep-gray/60 hover:text-deep-gray transition-colors"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
