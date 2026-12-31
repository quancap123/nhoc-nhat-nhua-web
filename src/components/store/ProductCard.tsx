"use client";

import React from "react";
import Link from "next/link";
import { Clock, ShoppingBag, Sparkles } from "lucide-react";
import { daysUntil, formatJpy, formatVnd } from "@/lib/format";
import { calculateDepositVnd } from "@/lib/pricing";
import { useCart } from "@/context/CartContext";

export interface ProductCardData {
  id: string;
  slug: string;
  name: string;
  saleType: string;
  priceVnd: number;
  priceJpy?: number | null;
  originalPriceVnd?: number | null;
  depositPercent: number;
  depositAmountVnd?: number | null;
  releaseDate?: string | null;
  preorderDeadline?: string | Date | null;
  scale?: string | null;
  stock: number;
  preorderSlots: number;
  preorderBooked: number;
  isHot?: boolean;
  brand?: { name: string; slug: string } | null;
  category?: { name: string; slug: string } | null;
  images?: { url: string; alt?: string | null }[];
  variants?: { id: string; name: string; priceDeltaVnd: number; isDefault: boolean; stock: number }[];
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { addItem } = useCart();
  const isPreOrder = product.saleType === "PRE_ORDER";
  const image = product.images?.[0]?.url || "/images/products/scale-samurai.jpg";
  const depositVnd = calculateDepositVnd(
    product.priceVnd,
    product.depositPercent,
    product.depositAmountVnd
  );
  const daysLeft = isPreOrder ? daysUntil(product.preorderDeadline) : null;
  const preorderClosed = isPreOrder && daysLeft !== null && daysLeft <= 0;
  const remainingSlots = Math.max(0, product.preorderSlots - product.preorderBooked);
  const outOfStock =
    preorderClosed ||
    (!isPreOrder && product.stock <= 0) ||
    (isPreOrder && product.preorderSlots > 0 && remainingSlots <= 0);
  const defaultVariant =
    product.variants?.find((v) => v.isDefault) || product.variants?.[0];

  const handleQuickAdd = () => {
    if (outOfStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image,
      brandName: product.brand?.name,
      variantId: defaultVariant?.id ?? null,
      variantName: defaultVariant?.name ?? null,
      saleType: isPreOrder ? "PRE_ORDER" : "IN_STOCK",
      paymentOption: isPreOrder ? "DEPOSIT" : "FULL",
      releaseDate: product.releaseDate,
      unitPriceVnd: product.priceVnd + (defaultVariant?.priceDeltaVnd || 0),
      unitDepositVnd: depositVnd,
      quantity: 1,
      maxQty: isPreOrder ? Math.max(1, remainingSlots || 10) : Math.max(1, product.stock),
    });
  };

  return (
    <article className="group gallery-card gallery-card-hover flex flex-col overflow-hidden">
      {/* Image Showcase (Link wraps image; Quick Add button is a valid HTML sibling) */}
      <div className="relative aspect-square overflow-hidden bg-[#F5F4F0] border-b border-line/70">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Top Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {isPreOrder ? (
            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50/95 backdrop-blur-sm border border-amber-300/80 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-800 shadow-sm">
              PRE-ORDER · {product.releaseDate || "2027"}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50/95 backdrop-blur-sm border border-emerald-300/80 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-800 shadow-sm">
              SẴN KHO · {product.stock}
            </span>
          )}
          {preorderClosed ? (
            <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-700 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
              Đã đóng sổ Pre-order
            </span>
          ) : daysLeft !== null && daysLeft <= 10 ? (
            <span className="inline-flex items-center gap-1 rounded-lg bg-crimson-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
              <Clock className="h-3 w-3" />
              Đóng sổ sau {daysLeft} ngày
            </span>
          ) : null}
        </div>

        {/* Scale Tag */}
        {product.scale && (
          <span className="pointer-events-none absolute right-3 top-3 rounded-lg bg-surface/90 backdrop-blur-sm border border-line px-2 py-0.5 font-mono text-[10px] font-semibold text-ink">
            {product.scale}
          </span>
        )}

        {/* Quick Add (Sibling button — valid accessible HTML) */}
        {!outOfStock && (
          <button
            type="button"
            onClick={handleQuickAdd}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-ink/90 px-3 py-2 text-xs font-semibold text-white opacity-95 shadow-md backdrop-blur-sm transition hover:bg-crimson-600 sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 focus:opacity-100"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {isPreOrder ? "Đặt cọc nhanh" : "Thêm vào giỏ"}
          </button>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] text-ink-subtle">
          <span className="font-medium truncate">{product.brand?.name || "Japan Official"}</span>
          {product.priceJpy ? (
            <span className="font-mono text-[10px] shrink-0">{formatJpy(product.priceJpy)}</span>
          ) : null}
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1.5 text-sm font-semibold text-ink leading-snug line-clamp-2 group-hover:text-crimson-600 transition-colors"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-base font-bold text-ink">
              {formatVnd(product.priceVnd)}
            </span>
            {product.originalPriceVnd && product.originalPriceVnd > product.priceVnd && (
              <span className="font-mono text-xs text-ink-subtle line-through">
                {formatVnd(product.originalPriceVnd)}
              </span>
            )}
          </div>

          {isPreOrder ? (
            <div className="mt-2 flex items-center justify-between rounded-lg bg-amber-50/80 border border-amber-200/70 px-2.5 py-1.5 text-[11px]">
              <span className="text-amber-800 font-medium inline-flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-amber-600" />
                Cọc {product.depositPercent}%:
              </span>
              <span className="font-mono font-bold text-crimson-600">
                {formatVnd(depositVnd)}
              </span>
            </div>
          ) : (
            <div className="mt-2 flex items-center justify-between text-[11px] text-ink-subtle">
              <span>Giao ngay 1–3 ngày</span>
              <span className="text-emerald-700 font-medium">Chống sốc 2 lớp</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
