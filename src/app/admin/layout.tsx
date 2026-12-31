"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Globe,
  Tag,
  Settings,
  MessageSquare,
  ArrowLeft,
  LogOut,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const ADMIN_NAV = [
  { href: "/admin", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Đơn hàng & Nhật–Việt", icon: ShoppingCart },
  { href: "/admin/products", label: "Sản phẩm Figure", icon: Package },
  { href: "/admin/proxy-orders", label: "Đơn Order Link Nhật", icon: Globe },
  { href: "/admin/vouchers", label: "Mã giảm giá", icon: Tag },
  { href: "/admin/reviews", label: "Đánh giá", icon: MessageSquare },
  { href: "/admin/settings", label: "Tỷ giá & VietQR", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-alabaster text-sm text-ink-muted">
        Đang kiểm tra phiên quản trị...
      </div>
    );
  }

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-alabaster px-4">
        <div className="gallery-card max-w-md w-full p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-crimson-50 text-crimson-600 border border-crimson-200">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-extrabold text-ink">Khu vực Quản trị Admin</h1>
          <p className="text-sm text-ink-muted">
            Bạn cần đăng nhập bằng tài khoản có quyền Quản trị (Admin) để truy cập bảng điều khiển.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/login" className="btn-primary">
              Đăng nhập Admin
            </Link>
            <Link href="/" className="btn-outline">
              Về cửa hàng
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-alabaster flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-line bg-surface flex flex-col">
        <div className="p-5 border-b border-line flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-crimson-600 text-white font-mono text-xs font-bold">
              管理
            </div>
            <div>
              <div className="text-sm font-extrabold text-ink">Nhóc Nhặt Nhựa</div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-crimson-600">
                Admin Console
              </div>
            </div>
          </Link>
        </div>

        <nav className="p-3 flex-1 flex lg:flex-col gap-1 overflow-x-auto">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold shrink-0 transition ${
                  active
                    ? "bg-ink text-white"
                    : "text-ink-muted hover:bg-alabaster hover:text-ink"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-line space-y-2 hidden lg:block">
          <Link href="/" className="btn-outline w-full py-2 text-xs">
            <ArrowLeft className="h-3.5 w-3.5" />
            Xem trang khách hàng
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/");
            }}
            className="w-full flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold text-ink-muted hover:bg-zinc-100 hover:text-crimson-600"
          >
            <LogOut className="h-3.5 w-3.5" />
            Đăng xuất ({user.name.split(" ").slice(-1)[0]})
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 overflow-x-auto">{children}</main>
    </div>
  );
}
