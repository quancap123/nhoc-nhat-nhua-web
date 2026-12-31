import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Globe,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Calculator,
  PackageSearch,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/store/ProductCard";
import { formatVnd } from "@/lib/format";

export const revalidate = 60;

export default async function HomePage() {
  const [categories, brands, preorderProducts, inStockProducts, setting] =
    await Promise.all([
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.brand.findMany({ orderBy: { name: "asc" } }),
      prisma.product.findMany({
        where: { isActive: true, saleType: "PRE_ORDER" },
        orderBy: [{ preorderDeadline: "asc" }, { isFeatured: "desc" }],
        take: 4,
        include: {
          brand: true,
          category: true,
          images: { orderBy: { sortOrder: "asc" } },
          variants: true,
        },
      }),
      prisma.product.findMany({
        where: { isActive: true, saleType: "IN_STOCK" },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        take: 4,
        include: {
          brand: true,
          category: true,
          images: { orderBy: { sortOrder: "asc" } },
          variants: true,
        },
      }),
      prisma.shopSetting.upsert({
        where: { id: "default" },
        update: {},
        create: { id: "default" },
      }),
    ]);

  return (
    <div className="pb-12">
      {/* HERO SHOWCASE */}
      <section className="relative overflow-hidden border-b border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-crimson-200 bg-crimson-50 px-3.5 py-1.5 text-xs font-semibold text-crimson-700">
                <span className="font-mono">秋葉原</span>
                <span className="h-1 w-1 rounded-full bg-crimson-500" />
                <span>Chính hãng Nhật Bản · Cọc chỉ từ 30%</span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl lg:text-[42px] leading-[1.15]">
                Phòng Trưng Bày{" "}
                <span className="text-crimson-600">Figure & Đồ Chơi Nhật</span>{" "}
                Chuẩn Sưu Tầm.
              </h1>

              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                Từ Scale Figure 1/7, Nendoroid, Gunpla MGEX có sẵn tại kho Việt Nam cho tới mở sổ{" "}
                <strong className="text-ink">Pre-order chính hãng</strong> và dịch vụ{" "}
                <strong className="text-ink">Order hộ Mercari / AmiAmi</strong> — minh bạch tỷ giá Yên, đóng gói chống sốc 2 lớp bảo vệ góc hộp.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/preorder" className="btn-primary px-6 py-3">
                  <Sparkles className="h-4 w-4" />
                  Xem lịch Pre-order
                </Link>
                <Link href="/products?saleType=IN_STOCK" className="btn-ink px-6 py-3">
                  Hàng có sẵn giao ngay
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {/* Quick Trust Metrics */}
              <div className="grid grid-cols-3 gap-4 border-t border-line pt-6">
                <div>
                  <div className="font-mono text-xl font-bold text-ink">100%</div>
                  <div className="mt-0.5 text-xs text-ink-subtle">Tem chính hãng JP</div>
                </div>
                <div>
                  <div className="font-mono text-xl font-bold text-crimson-600">
                    {setting.jpyRateVnd}đ
                  </div>
                  <div className="mt-0.5 text-xs text-ink-subtle">Tỷ giá 1 JPY hôm nay</div>
                </div>
                <div>
                  <div className="font-mono text-xl font-bold text-ink">30%</div>
                  <div className="mt-0.5 text-xs text-ink-subtle">Đặt cọc Pre-order</div>
                </div>
              </div>
            </div>

            {/* Right Studio Visual */}
            <div className="lg:col-span-7">
              <div className="relative overflow-hidden rounded-3xl border border-line bg-[#F5F4F0] shadow-gallery">
                <img
                  src="/images/hero-showcase.jpg"
                  alt="Phòng trưng bày Figure Nhật Nhóc Nhặt Nhựa"
                  className="aspect-[16/10] w-full object-cover"
                />
                {/* Floating Collector Spec Pill */}
                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/70 bg-surface/95 px-4 py-3 backdrop-blur-md shadow-lg">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-crimson-600 text-white font-mono text-xs font-bold">
                      JP
                    </span>
                    <div>
                      <div className="text-xs font-bold text-ink">
                        Đợt Pre-order Q2–Q4/2027 đang mở sổ
                      </div>
                      <div className="text-[11px] text-ink-subtle">
                        Alter · Good Smile · Bandai Spirits · MegaHouse · Aniplex+
                      </div>
                    </div>
                  </div>
                  <Link
                    href="/tracking"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3 py-1.5 text-xs font-semibold text-white hover:bg-crimson-600 transition"
                  >
                    <PackageSearch className="h-3.5 w-3.5" />
                    Tra cứu đơn Nhật–Việt
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES GRID */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-crimson-600">
              カテゴリー · Danh mục
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink">
              Khám phá theo dòng đồ chơi Nhật
            </h2>
          </div>
          <Link
            href="/products"
            className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-ink hover:text-crimson-600"
          >
            Xem tất cả <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}`}
              className="group gallery-card gallery-card-hover overflow-hidden p-3 flex flex-col"
            >
              <div className="aspect-square overflow-hidden rounded-xl bg-[#F5F4F0] border border-line/60">
                <img
                  src={cat.imageUrl || "/images/products/scale-samurai.jpg"}
                  alt={cat.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="mt-3 text-center">
                <div className="text-sm font-bold text-ink group-hover:text-crimson-600 transition">
                  {cat.name}
                </div>
                {cat.nameJp && (
                  <div className="mt-0.5 font-mono text-[10px] text-ink-subtle truncate">
                    {cat.nameJp}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* PRE-ORDER SPOTLIGHT */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-700">
              <Clock className="h-3.5 w-3.5" />
              <span>ご予約 · Sắp đóng sổ Pre-order</span>
            </div>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink">
              Pre-order Nổi Bật — Đặt Cọc Giữ Suất
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Chỉ cần đặt cọc từ 30% qua VietQR. Số tiền còn lại thanh toán khi figure cập bến kho Việt Nam.
            </p>
          </div>
          <Link href="/preorder" className="btn-outline">
            Xem trọn lịch Pre-order
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {preorderProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* IN-STOCK SECTION */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>在庫あり · Giao nhanh toàn quốc</span>
            </div>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink">
              Hàng Có Sẵn Tại Kho Nhóc Nhặt Nhựa
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Miễn phí vận chuyển chống sốc cho đơn từ {formatVnd(setting.freeShipThresholdVnd)}. Hỗ trợ cả VietQR & COD.
            </p>
          </div>
          <Link href="/products?saleType=IN_STOCK" className="btn-outline">
            Xem tất cả hàng sẵn
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {inStockProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* JAPAN PROXY ORDER BANNER */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-ink bg-ink text-white p-8 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-semibold text-amber-300">
                <Globe className="h-3.5 w-3.5" />
                Dịch vụ Mua Hộ & Đấu Giá Nội Địa Nhật
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                Bạn tìm thấy Figure hiếm trên{" "}
                <span className="text-crimson-500">Mercari, AmiAmi, Yahoo Auctions</span>?
              </h2>
              <p className="text-sm text-zinc-300 leading-relaxed max-w-2xl">
                Chỉ cần dán link sản phẩm và nhập giá Yên (JPY), hệ thống sẽ tự tính tổng chi phí về tay theo tỷ giá thực tế{" "}
                <strong className="text-white font-mono">1 JPY = {setting.jpyRateVnd} VNĐ</strong> · công mua hộ chỉ{" "}
                <strong className="text-white font-mono">{setting.proxyServiceFeePercent}%</strong> · cước vận chuyển JP→VN{" "}
                <strong className="text-white font-mono">{formatVnd(setting.jpToVnShipPerKgVnd)}/kg</strong>.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/order-nhat" className="btn-primary px-6 py-3">
                  <Calculator className="h-4 w-4" />
                  Tính giá & Gửi link Order Nhật
                </Link>
                <Link
                  href="/tracking"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
                >
                  Xem mẫu hành trình đơn hàng
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm space-y-3">
                <div className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                  Sàn Nhật hỗ trợ mua ngay trong 15 phút
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold">
                  {[
                    "Mercari JP (2nd / Like New)",
                    "AmiAmi (Pre-owned A/B)",
                    "Yahoo! Auctions (Đấu giá)",
                    "Mandarake Akihabara",
                    "Good Smile Online JP",
                    "Premium Bandai / Amazon JP",
                  ].map((site) => (
                    <div
                      key={site}
                      className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-zinc-100"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-crimson-500 shrink-0" />
                      <span className="truncate">{site}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OFFICIAL JAPANESE BRANDS */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="text-center mb-6">
          <span className="font-mono text-xs uppercase tracking-widest text-ink-subtle">
            Đối tác & Hãng Nhật Bản Chính Hãng
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/products?brand=${brand.slug}`}
              className="flex items-center justify-center rounded-2xl border border-line bg-surface px-4 py-4 text-center text-xs font-bold tracking-tight text-ink-muted transition hover:border-ink hover:text-ink hover:shadow-sm"
            >
              {brand.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
