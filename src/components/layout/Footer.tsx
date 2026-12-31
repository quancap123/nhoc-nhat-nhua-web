"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, PackageCheck, Plane, PhoneCall, MapPin } from "lucide-react";

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="mt-20 border-t border-line bg-surface">
      {/* Collector Guarantees */}
      <div className="border-b border-line bg-alabaster/70">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-crimson-50 text-crimson-600 border border-crimson-100">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink">100% Chính Hãng Nhật Bản</h3>
              <p className="mt-0.5 text-xs text-ink-muted leading-relaxed">
                Nguyên seal tem bản quyền Good Smile, Bandai Spirits, Alter, MegaHouse. Phát hiện bootleg đền gấp 10.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
              <PackageCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink">Đóng Gói Bảo Vệ Góc Hộp</h3>
              <p className="mt-0.5 text-xs text-ink-muted leading-relaxed">
                Bọc 2 lớp xốp nổ chống sốc + bo góc + thùng carton 5 lớp chuyên dụng cho dân sưu tầm giữ hộp.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100">
              <Plane className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink">Hành Trình Nhật–Việt Minh Bạch</h3>
              <p className="mt-0.5 text-xs text-ink-muted leading-relaxed">
                Đặt cọc Pre-order từ 30%, theo dõi trực tuyến từng chặng từ kho Tokyo về tới tận tay bạn.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Links */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-crimson-600 text-white font-mono text-xs font-bold">
              日本
            </div>
            <div>
              <div className="text-base font-bold text-ink">Nhóc Nhặt Nhựa</div>
              <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-ink-subtle">
                Akihabara Collector
              </div>
            </div>
          </div>
          <p className="mt-4 text-xs text-ink-muted leading-relaxed">
            Cửa hàng chuyên Figure, Nendoroid, Gunpla, Ichiban Kuji & dịch vụ Order săn hàng nội địa Nhật uy tín cho cộng đồng sưu tầm Việt Nam.
          </p>
          <div className="mt-4 space-y-1.5 text-xs text-ink-muted">
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-crimson-600 shrink-0" />
              <span>128 Nguyễn Trãi, Quận 1, TP. Hồ Chí Minh</span>
            </div>
            <div className="flex items-center gap-2">
              <PhoneCall className="h-3.5 w-3.5 text-crimson-600 shrink-0" />
              <span className="font-mono font-semibold text-ink">0909 686 899</span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-ink">Danh mục sản phẩm</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-muted">
            <li><Link href="/products?category=scale-figure" className="hover:text-crimson-600">Scale Figure 1/7 · 1/6</Link></li>
            <li><Link href="/products?category=nendoroid" className="hover:text-crimson-600">Nendoroid Chibi</Link></li>
            <li><Link href="/products?category=gunpla-model-kit" className="hover:text-crimson-600">Gunpla & Model Kit</Link></li>
            <li><Link href="/products?category=figma-action" className="hover:text-crimson-600">Figma & Action Figure</Link></li>
            <li><Link href="/products?category=ichiban-kuji-prize" className="hover:text-crimson-600">Ichiban Kuji & Prize</Link></li>
            <li><Link href="/products?category=blindbox-gachapon" className="hover:text-crimson-600">Blind Box & Gachapon</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-ink">Dịch vụ Order Nhật</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-muted">
            <li><Link href="/preorder" className="hover:text-crimson-600">Lịch phát hành Pre-order</Link></li>
            <li><Link href="/order-nhat" className="hover:text-crimson-600">Order hộ Mercari / AmiAmi</Link></li>
            <li><Link href="/order-nhat" className="hover:text-crimson-600">Công cụ tính giá Yên (JPY)</Link></li>
            <li><Link href="/tracking" className="hover:text-crimson-600">Tra cứu hành trình đơn hàng</Link></li>
            <li><Link href="/account" className="hover:text-crimson-600">Theo dõi công nợ tiền cọc</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-ink">Hỗ trợ & Tài khoản</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-muted">
            <li><Link href="/login" className="hover:text-crimson-600">Đăng nhập / Đăng ký</Link></li>
            <li><Link href="/cart" className="hover:text-crimson-600">Giỏ hàng & Thanh toán VietQR</Link></li>
            <li><Link href="/admin" className="hover:text-crimson-600">Cổng quản trị Admin</Link></li>
          </ul>
          <div className="mt-5 rounded-xl border border-line bg-alabaster p-3 text-xs text-ink-muted">
            <div className="font-semibold text-ink">Giờ hỗ trợ khách hàng:</div>
            <div className="mt-1">09:00 – 21:30 (Thứ 2 – Chủ nhật)</div>
            <div className="mt-0.5 text-[11px] text-ink-subtle">Hỗ trợ săn hàng Mercari / Yahoo Auctions nhanh qua Zalo.</div>
          </div>
        </div>
      </div>

      <div className="border-t border-line py-5 text-center text-xs text-ink-subtle">
        © {new Date().getFullYear()} Nhóc Nhặt Nhựa · Akihabara Collector Store Vietnam. Chính hãng 100% từ Nhật Bản.
      </div>
    </footer>
  );
}
