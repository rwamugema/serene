"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Icon } from "@iconify/react";

const adminNav = [
  { href: "/dashboard/admin",           label: "Overview",    icon: "mdi:home-outline" },
  { href: "/dashboard/admin/vendors",   label: "Vendors",     icon: "mdi:badge-account-outline" },
  { href: "/dashboard/admin/products",  label: "Products",    icon: "mdi:cube-outline" },
  { href: "/dashboard/admin/cases",     label: "Cases",       icon: "mdi:clipboard-text-outline" },
  { href: "/dashboard/admin/services",  label: "Services",    icon: "mdi:shape-outline" },
  { href: "/dashboard/admin/users",     label: "Users",       icon: "mdi:account-group-outline" },
];

const vendorNav = [
  { href: "/dashboard/vendor",              label: "Overview",   icon: "mdi:home-outline" },
  { href: "/dashboard/vendor/products",     label: "My Products",icon: "mdi:cube-outline" },
  { href: "/dashboard/vendor/cases",        label: "Case Items", icon: "mdi:clipboard-text-outline" },
  { href: "/dashboard/vendor/profile",      label: "Profile",    icon: "mdi:badge-account-outline" },
];

interface SidebarProps {
  collapsed: boolean;
  onCollapsedChange: (v: boolean) => void;
}

export function Sidebar({ collapsed, onCollapsedChange }: SidebarProps) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/dashboard/admin");
  const navItems = isAdmin ? adminNav : vendorNav;
  const role = isAdmin ? "Administrator" : "Vendor";

  return (
    <aside
      className={`fixed top-0 left-0 h-full z-40 flex flex-col bg-[#2e2e2e] transition-[width] duration-200 ${
        collapsed ? "w-16" : "w-60"
      }`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <span className="flex-shrink-0 bg-white/10 rounded-full p-0.5">
          <Image src="/icon.png" alt="Amahoro" width={32} height={32} className="w-7 h-7 rounded-full" />
        </span>
        {!collapsed && (
          <div className="min-w-0">
            <p className="font-serif text-[#f5f5f5] text-sm font-bold leading-tight truncate">Amahoro</p>
            <p className="text-white/40 text-[10px] font-semibold tracking-widest uppercase truncate">{role}</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-0.5 px-2">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 ${
                    active
                      ? "bg-white/15 text-[#f5f5f5]"
                      : "text-white/50 hover:bg-white/8 hover:text-white/80"
                  }`}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon icon={item.icon} width={18} height={18} className="flex-shrink-0" aria-hidden="true" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom */}
      <div className="border-t border-white/10 px-2 py-3 space-y-1">
        <Link
          href="/dashboard/admin/settings"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/50 hover:text-white/80 hover:bg-white/8 text-sm transition-colors duration-200"
          title={collapsed ? "Settings" : undefined}
        >
          <Icon icon="mdi:cog-outline" width={18} height={18} aria-hidden="true" />
          {!collapsed && <span>Settings</span>}
        </Link>
        <Link
          href="/"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/50 hover:text-white/80 hover:bg-white/8 text-sm transition-colors duration-200"
          title={collapsed ? "Back to site" : undefined}
        >
          <Icon icon="mdi:arrow-left" width={18} height={18} aria-hidden="true" />
          {!collapsed && <span>Back to site</span>}
        </Link>
        <button
          onClick={() => onCollapsedChange(!collapsed)}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/40 hover:text-white/70 hover:bg-white/8 text-sm transition-colors duration-200"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <Icon
            icon={collapsed ? "mdi:chevron-double-right" : "mdi:chevron-double-left"}
            width={18}
            height={18}
            aria-hidden="true"
          />
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
