"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  ShoppingBag,
  User,
  ShieldCheck,
  Menu,
  X,
  PackageSearch,
  Sparkles,
  Globe,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

const NAV_LINKS = [
  { href: "/products", label: "Tất cả Figure" },
  { href: "/products?saleType=IN_STOCK", label: "Sẵn kho VN" },
  { href: "/preorder", label: "Lịch Pre-order" },
  { href: "/order-nhat", label: "Order Link Nhật" },
  { href: "/tracking", label: "Tra cứu đơn" },
];

export function Header({ announcement }: { announcement?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const { totalCount, openDrawer } = useCart();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [barText, setBarText] = useState(
    announcement ||
      "Tỷ giá Order Nhật hôm nay: 1 JPY = 175 VNĐ · Miễn phí ship nội địa đơn từ 2.000.000đ · Pre-order cọc chỉ từ 30%"
  );

  useEffect(() => {
    fetch("/api/settings/public")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.setting?.announcementBar) setBarText(d.setting.announcementBar);
      })
      .catch(() => {});
  }, []);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-md">
      {/* Top Announcement Bar */}
      <div className="bg-ink text-zinc-100 text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 truncate">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-crimson-500 shrink-0" />
            <span className="truncate font-medium">{barText}</span>
          </div>
          <div className="hidden md:flex items-center gap-4 shrink-0 text-zinc-300">
            <Link href="/order-nhat" className="hover:text-white transition inline-flex items-center gap-1">
              <Globe className="h-3.5 w-3.5 text-crimson-500" />
              Săn hàng Mercari / AmiAmi
            </Link>
            <Link href="/tracking" className="hover:text-white transition inline-flex items-center gap-1">
              <PackageSearch className="h-3.5 w-3.5" />
              Hành trình Nhật–Việt
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-crimson-600 text-white font-mono text-xs font-bold tracking-tighter shadow-sm group-hover:bg-crimson-700 transition">
              <div className="flex flex-col items-center leading-none">
                <span>日本</span>
                <span className="text-[9px] mt-0.5 opacity-90">NNN</span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-ink leading-none">
                Nhóc Nhặt Nhựa
              </span>
              <span className="mt-1 text-[10px] font-mono uppercase tracking-[0.16em] text-ink-subtle">
                Akihabara Collector
              </span>
            </div>
          </Link>

          {/* Desktop Search */}
          <form onSubmit={handleSearch} className="hidden lg:flex flex-1 min-w-[230px] max-w-sm mx-2">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm Figure, Nendoroid, Gunpla..."
                className="w-full rounded-full border border-line bg-alabaster py-2 pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle outline-none transition focus:border-ink focus:bg-surface"
              />
            </div>
          </form>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-0.5 shrink-0">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/products"
                  ? pathname === "/products"
                  : pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-2.5 py-2 text-[13px] font-medium whitespace-nowrap transition ${
                    active
                      ? "bg-zinc-100 text-ink font-semibold"
                      : "text-ink-muted hover:bg-zinc-50 hover:text-ink"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-crimson-200 bg-crimson-50 px-3 py-2 text-xs font-semibold text-crimson-700 hover:bg-crimson-100 transition"
              >
                <ShieldCheck className="h-4 w-4" />
                Quản trị
              </Link>
            )}

            <Link
              href={user ? "/account" : "/login"}
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm font-medium text-ink hover:border-zinc-400 transition"
              title={user ? user.name : "Đăng nhập"}
            >
              <User className="h-4 w-4 text-ink-muted" />
              <span className="hidden sm:inline max-w-[110px] truncate">
                {user ? user.name.split(" ").slice(-1)[0] : "Đăng nhập"}
              </span>
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              className="relative inline-flex items-center gap-2 rounded-xl bg-ink px-3.5 py-2 text-sm font-semibold text-white hover:bg-zinc-800 transition"
              aria-label="Mở giỏ hàng"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Giỏ</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-crimson-600 px-1.5 font-mono text-[11px] font-bold text-white">
                {totalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="inline-flex xl:hidden items-center justify-center rounded-xl border border-line p-2 text-ink hover:bg-zinc-50"
              aria-label="Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-line bg-surface px-4 pb-5 pt-3 space-y-3">
          <form onSubmit={handleSearch} className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm Figure, Nendoroid, Gunpla..."
              className="w-full rounded-xl border border-line bg-alabaster py-2.5 pl-10 pr-4 text-sm"
            />
          </form>
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-line bg-alabaster px-3.5 py-2.5 text-sm font-medium text-ink hover:border-ink"
              >
                {link.label}
              </Link>
            ))}
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-crimson-200 bg-crimson-50 px-3.5 py-2.5 text-sm font-semibold text-crimson-700 inline-flex items-center gap-1.5"
              >
                <Sparkles className="h-4 w-4" />
                Admin Panel
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
