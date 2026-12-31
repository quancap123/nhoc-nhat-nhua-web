"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Heart,
  ShoppingBag,
  ShieldCheck,
  Clock,
  PackageCheck,
  Star,
  CheckCircle2,
  Calendar,
  Minus,
  Plus,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { daysUntil, formatDateVn, formatJpy, formatVnd } from "@/lib/format";
import { calculateDepositVnd } from "@/lib/pricing";
import { ProductCard, ProductCardData } from "./ProductCard";

interface ProductDetailProps {
  product: {
    id: string;
    slug: string;
    sku: string;
    name: string;
    subtitle?: string | null;
    saleType: string;
    priceVnd: number;
    priceJpy?: number | null;
    originalPriceVnd?: number | null;
    depositPercent: number;
    depositAmountVnd?: number | null;
    releaseDate?: string | null;
    preorderDeadline?: string | null;
    scale?: string | null;
    heightCm?: string | null;
    material?: string | null;
    authenticityNote: string;
    stock: number;
    preorderSlots: number;
    preorderBooked: number;
    description: string;
    category: { name: string; slug: string };
    brand: { name: string; slug: string };
    series: { name: string; slug: string };
    images: { id: string; url: string; alt?: string | null }[];
    variants: {
      id: string;
      name: string;
      priceDeltaVnd: number;
      stock: number;
      isDefault: boolean;
      imageUrl?: string | null;
    }[];
    reviews: {
      id: string;
      authorName: string;
      rating: number;
      comment: string;
      isVerified: boolean;
      createdAt: string;
    }[];
  };
  related: ProductCardData[];
  initialWished: boolean;
}

export function ProductDetailClient({
  product,
  related,
  initialWished,
}: ProductDetailProps) {
  const { addItem } = useCart();
  const { user } = useAuth();
  const isPreOrder = product.saleType === "PRE_ORDER";

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants.find((v) => v.isDefault)?.id || product.variants[0]?.id || null
  );
  const [paymentOption, setPaymentOption] = useState<"DEPOSIT" | "FULL">(
    isPreOrder ? "DEPOSIT" : "FULL"
  );
  const [qty, setQty] = useState(1);
  const [wished, setWished] = useState(initialWished);
  const [wishMsg, setWishMsg] = useState<string | null>(null);

  // Review state
  const [reviews, setReviews] = useState(product.reviews);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState<string | null>(null);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const variantDelta = selectedVariant?.priceDeltaVnd ?? 0;
  const effectivePrice = Math.max(0, product.priceVnd + variantDelta);
  const unitDepositVnd = calculateDepositVnd(
    product.priceVnd,
    product.depositPercent,
    product.depositAmountVnd,
    variantDelta
  );
  const dueTodayPerUnit =
    isPreOrder && paymentOption === "DEPOSIT" ? unitDepositVnd : effectivePrice;
  const remainingLaterPerUnit = Math.max(0, effectivePrice - dueTodayPerUnit);

  const daysLeft = isPreOrder ? daysUntil(product.preorderDeadline) : null;
  const preorderClosed = isPreOrder && daysLeft !== null && daysLeft <= 0;
  const remainingSlots = Math.max(0, product.preorderSlots - product.preorderBooked);
  const variantStock = selectedVariant ? selectedVariant.stock : 99;
  const maxQty = isPreOrder
    ? Math.max(1, Math.min(remainingSlots || 10, variantStock || 10))
    : Math.max(1, Math.min(product.stock, variantStock));
  const outOfStock =
    preorderClosed ||
    variantStock <= 0 ||
    (!isPreOrder && product.stock <= 0) ||
    (isPreOrder && product.preorderSlots > 0 && remainingSlots <= 0);

  const images =
    product.images.length > 0
      ? product.images
      : [{ id: "fallback", url: "/images/products/scale-samurai.jpg", alt: product.name }];

  const handleAddToCart = () => {
    if (outOfStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: selectedVariant?.imageUrl || images[0].url,
      brandName: product.brand.name,
      variantId: selectedVariant?.id ?? null,
      variantName: selectedVariant?.name ?? null,
      saleType: isPreOrder ? "PRE_ORDER" : "IN_STOCK",
      paymentOption: isPreOrder ? paymentOption : "FULL",
      releaseDate: product.releaseDate,
      unitPriceVnd: effectivePrice,
      unitDepositVnd,
      quantity: qty,
      maxQty,
    });
  };

  const handleWishlist = async () => {
    setWishMsg(null);
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id }),
    });
    if (res.status === 401) {
      setWishMsg("Vui lòng đăng nhập để lưu sản phẩm yêu thích.");
      return;
    }
    if (res.ok) {
      const data = await res.json();
      setWished(data.wished);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewSubmitting(true);
    setReviewMessage(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewMessage(data.error || "Không thể gửi đánh giá");
      } else {
        setReviews((prev) => [data.review, ...prev]);
        setReviewComment("");
        setReviewMessage("Cảm ơn bạn đã gửi đánh giá!");
      }
    } finally {
      setReviewSubmitting(false);
    }
  };

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "5.0";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-ink-subtle">
        <Link href="/" className="hover:text-ink">Trang chủ</Link>
        <span>/</span>
        <Link href={`/products?category=${product.category.slug}`} className="hover:text-ink">
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-ink font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Split */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-line bg-[#F5F4F0] shadow-gallery">
            <img
              src={images[selectedImageIdx]?.url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute left-4 top-4 flex flex-col gap-2">
              {isPreOrder ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50/95 border border-amber-300 px-3 py-1.5 text-xs font-bold text-amber-800 shadow-sm">
                  <Sparkles className="h-3.5 w-3.5" />
                  PRE-ORDER · Dự kiến {product.releaseDate || "2027"}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50/95 border border-emerald-300 px-3 py-1.5 text-xs font-bold text-emerald-800 shadow-sm">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  SẴN KHO VIỆT NAM · Giao ngay
                </span>
              )}
              {preorderClosed ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-700 px-3 py-1 text-xs font-bold text-white shadow-sm">
                  <Clock className="h-3.5 w-3.5" />
                  Đã đóng sổ Pre-order
                </span>
              ) : daysLeft !== null ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-crimson-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
                  <Clock className="h-3.5 w-3.5" />
                  Còn {daysLeft} ngày chốt sổ Pre-order
                </span>
              ) : null}
            </div>
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-[#F5F4F0] transition ${
                    selectedImageIdx === idx
                      ? "border-crimson-600 ring-2 ring-crimson-600/20"
                      : "border-line opacity-75 hover:opacity-100"
                  }`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Purchase Panel */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Link
                href={`/products?brand=${product.brand.slug}`}
                className="rounded-lg bg-zinc-100 px-2.5 py-1 font-semibold text-ink hover:bg-zinc-200"
              >
                {product.brand.name}
              </Link>
              <Link
                href={`/products?series=${product.series.slug}`}
                className="rounded-lg border border-line bg-surface px-2.5 py-1 font-medium text-ink-muted hover:border-ink"
              >
                {product.series.name}
              </Link>
              <span className="font-mono text-ink-subtle">SKU: {product.sku}</span>
            </div>

            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-ink leading-tight">
              {product.name}
            </h1>
            {product.subtitle && (
              <p className="mt-1.5 text-sm text-ink-muted">{product.subtitle}</p>
            )}

            <div className="mt-3 flex items-center gap-3 text-xs text-ink-muted">
              <div className="flex items-center gap-1 text-amber-500 font-semibold">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="text-ink">{avgRating}</span>
              </div>
              <span>({reviews.length} đánh giá)</span>
              <span>·</span>
              <span className="text-emerald-700 font-medium">{product.authenticityNote}</span>
            </div>
          </div>

          {/* Price Card */}
          <div className="gallery-card p-5 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-3xl font-extrabold text-crimson-600">
                  {formatVnd(effectivePrice)}
                </span>
                {product.originalPriceVnd && product.originalPriceVnd > effectivePrice && (
                  <span className="font-mono text-sm text-ink-subtle line-through">
                    {formatVnd(product.originalPriceVnd)}
                  </span>
                )}
              </div>
              {product.priceJpy && (
                <span className="rounded-lg bg-alabaster border border-line px-2.5 py-1 font-mono text-xs text-ink-muted">
                  Giá gốc Nhật: {formatJpy(product.priceJpy)}
                </span>
              )}
            </div>

            {/* Variants */}
            {product.variants.length > 0 && (
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-ink-subtle mb-2">
                  Chọn phiên bản
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`rounded-xl border p-3 text-left transition ${
                        selectedVariant?.id === v.id
                          ? "border-ink bg-ink text-white"
                          : "border-line bg-alabaster text-ink hover:border-zinc-400"
                      }`}
                    >
                      <div className="text-xs font-semibold leading-snug">{v.name}</div>
                      <div
                        className={`mt-1 font-mono text-[11px] ${
                          selectedVariant?.id === v.id ? "text-zinc-300" : "text-ink-subtle"
                        }`}
                      >
                        {v.priceDeltaVnd === 0
                          ? "Giá tiêu chuẩn"
                          : v.priceDeltaVnd > 0
                            ? `+${formatVnd(v.priceDeltaVnd)}`
                            : formatVnd(v.priceDeltaVnd)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Pre-order Payment Plan Selector */}
            {isPreOrder && (
              <div className="space-y-3 border-t border-line pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
                    Phương án thanh toán Pre-order
                  </span>
                  {product.preorderSlots > 0 && (
                    <span className="text-xs font-medium text-amber-700">
                      Đã đặt {product.preorderBooked}/{product.preorderSlots} suất
                    </span>
                  )}
                </div>

                {product.preorderSlots > 0 && (
                  <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="h-full rounded-full bg-crimson-600 transition-all"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round((product.preorderBooked / product.preorderSlots) * 100)
                        )}%`,
                      }}
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentOption("DEPOSIT")}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      paymentOption === "DEPOSIT"
                        ? "border-crimson-600 bg-crimson-50/70 ring-1 ring-crimson-600"
                        : "border-line bg-surface hover:border-zinc-400"
                    }`}
                  >
                    <div className="text-xs font-bold text-ink">
                      Đặt cọc trước ({product.depositPercent}%)
                    </div>
                    <div className="mt-1 font-mono text-base font-extrabold text-crimson-600">
                      {formatVnd(unitDepositVnd)}
                    </div>
                    <div className="mt-0.5 text-[11px] text-ink-subtle">
                      Trả nốt khi hàng về VN
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentOption("FULL")}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      paymentOption === "FULL"
                        ? "border-crimson-600 bg-crimson-50/70 ring-1 ring-crimson-600"
                        : "border-line bg-surface hover:border-zinc-400"
                    }`}
                  >
                    <div className="text-xs font-bold text-ink">Thanh toán đủ 100%</div>
                    <div className="mt-1 font-mono text-base font-extrabold text-ink">
                      {formatVnd(effectivePrice)}
                    </div>
                    <div className="mt-0.5 text-[11px] text-ink-subtle">
                      Ưu tiên giao đầu đợt
                    </div>
                  </button>
                </div>

                {/* 2-Milestone Schedule Box */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-amber-900">
                      Mốc 1 — Thanh toán hôm nay (×{qty}):
                    </span>
                    <span className="font-mono font-bold text-crimson-600">
                      {formatVnd(dueTodayPerUnit * qty)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-amber-800">
                    <span>
                      Mốc 2 — Thanh toán khi hàng về kho VN ({product.releaseDate || "Dự kiến"}):
                    </span>
                    <span className="font-mono font-semibold">
                      {formatVnd(remainingLaterPerUnit * qty)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Qty + Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="inline-flex items-center rounded-xl border border-line bg-alabaster">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-3 text-ink-muted hover:text-ink"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-mono text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                  className="p-3 text-ink-muted hover:text-ink"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToCart}
                className="btn-primary flex-1 py-3.5 text-sm"
              >
                <ShoppingBag className="h-4 w-4" />
                {preorderClosed
                  ? "Đã đóng sổ Pre-order"
                  : outOfStock
                    ? "Tạm hết hàng / Hết suất"
                    : isPreOrder
                      ? paymentOption === "DEPOSIT"
                        ? `Đặt cọc ngay · ${formatVnd(dueTodayPerUnit * qty)}`
                        : `Pre-order trả đủ · ${formatVnd(effectivePrice * qty)}`
                      : `Thêm vào giỏ · ${formatVnd(effectivePrice * qty)}`}
              </button>

              <button
                type="button"
                onClick={handleWishlist}
                className={`rounded-xl border p-3.5 transition ${
                  wished
                    ? "border-crimson-300 bg-crimson-50 text-crimson-600"
                    : "border-line bg-surface text-ink-muted hover:border-ink hover:text-ink"
                }`}
                title="Yêu thích"
              >
                <Heart className={`h-5 w-5 ${wished ? "fill-crimson-600" : ""}`} />
              </button>
            </div>
            {wishMsg && <p className="text-xs text-crimson-600">{wishMsg}</p>}
          </div>

          {/* Collector Specs Table */}
          <div className="gallery-card p-5">
            <h2 className="text-sm font-bold text-ink mb-3 flex items-center gap-2">
              <PackageCheck className="h-4 w-4 text-crimson-600" />
              Thông số kỹ thuật Figure
            </h2>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <div className="border-b border-line/70 pb-2">
                <dt className="text-ink-subtle">Hãng sản xuất</dt>
                <dd className="mt-0.5 font-semibold text-ink">{product.brand.name}</dd>
              </div>
              <div className="border-b border-line/70 pb-2">
                <dt className="text-ink-subtle">Series / IP</dt>
                <dd className="mt-0.5 font-semibold text-ink">{product.series.name}</dd>
              </div>
              <div className="border-b border-line/70 pb-2">
                <dt className="text-ink-subtle">Tỉ lệ (Scale)</dt>
                <dd className="mt-0.5 font-mono font-semibold text-ink">{product.scale || "Non-scale"}</dd>
              </div>
              <div className="border-b border-line/70 pb-2">
                <dt className="text-ink-subtle">Chiều cao</dt>
                <dd className="mt-0.5 font-mono font-semibold text-ink">{product.heightCm || "Đang cập nhật"}</dd>
              </div>
              <div className="border-b border-line/70 pb-2">
                <dt className="text-ink-subtle">Chất liệu</dt>
                <dd className="mt-0.5 font-semibold text-ink">{product.material || "PVC & ABS"}</dd>
              </div>
              <div className="border-b border-line/70 pb-2">
                <dt className="text-ink-subtle">Thời gian phát hành</dt>
                <dd className="mt-0.5 font-semibold text-ink inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-crimson-600" />
                  {product.releaseDate || "Sẵn kho VN"}
                </dd>
              </div>
              {isPreOrder && product.preorderDeadline && (
                <div className="col-span-2 pt-1">
                  <dt className="text-ink-subtle">Hạn đóng sổ Pre-order dự kiến</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-crimson-600">
                    {formatDateVn(product.preorderDeadline)} (có thể đóng sớm khi hết suất đại lý Nhật)
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>

      {/* Description & Policy */}
      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 gallery-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-ink">Mô tả chi tiết sản phẩm</h2>
          <p className="text-sm text-ink-muted leading-relaxed whitespace-pre-line">
            {product.description}
          </p>
          <div className="rounded-2xl border border-line bg-alabaster p-4 space-y-2 text-xs text-ink-muted">
            <div className="font-bold text-ink flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Chính sách sưu tầm tại Nhóc Nhặt Nhựa
            </div>
            <ul className="list-disc pl-4 space-y-1">
              <li>Cam kết 100% chính hãng Nhật Bản, nguyên seal & tem bản quyền từ nhà phân phối.</li>
              <li>Hàng Pre-order có thể thay đổi ngày phát hành 1–2 tháng tùy thông báo của hãng tại Nhật; tiền cọc luôn được bảo lưu 100%.</li>
              <li>Hỗ trợ gửi ảnh kiểm tra góc hộp trước khi xuất kho Việt Nam.</li>
            </ul>
          </div>
        </div>

        {/* Reviews */}
        <div className="lg:col-span-5 gallery-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink">Đánh giá từ nhà sưu tầm</h2>
            <span className="font-mono text-sm font-bold text-amber-600">★ {avgRating} / 5</span>
          </div>

          {user ? (
            <form onSubmit={handleSubmitReview} className="space-y-3 rounded-2xl border border-line bg-alabaster p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-ink">Viết cảm nhận của bạn</span>
                <span className="text-ink-subtle">Với tên: <strong className="text-ink">{user.name}</strong></span>
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-0.5"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= reviewRating
                          ? "fill-amber-400 text-amber-400"
                          : "text-zinc-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                required
                rows={2}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Chia sẻ trải nghiệm đóng gói, chi tiết sơn, độ hoàn thiện..."
                className="input-field py-2 text-xs"
              />
              <button
                type="submit"
                disabled={reviewSubmitting}
                className="btn-ink w-full py-2 text-xs"
              >
                {reviewSubmitting ? "Đang gửi..." : "Gửi đánh giá"}
              </button>
              {reviewMessage && (
                <p className="text-xs font-medium text-emerald-700">{reviewMessage}</p>
              )}
            </form>
          ) : (
            <div className="rounded-2xl border border-line bg-alabaster p-4 text-center text-xs text-ink-muted space-y-2">
              <p>Đăng nhập để chia sẻ đánh giá xác thực về sản phẩm này.</p>
              <Link href="/login" className="btn-outline py-1.5 px-3 text-xs">
                Đăng nhập để đánh giá
              </Link>
            </div>
          )}

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {reviews.length === 0 ? (
              <p className="text-xs text-ink-subtle text-center py-4">
                Chưa có đánh giá nào. Hãy là người đầu tiên chia sẻ!
              </p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="rounded-xl border border-line/80 bg-surface p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-ink">{r.authorName}</span>
                      {r.isVerified && (
                        <span className="rounded-md bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                          Đã mua tại shop
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-amber-500">{"★".repeat(r.rating)}</span>
                  </div>
                  <p className="mt-1.5 text-ink-muted leading-relaxed">{r.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-bold text-ink mb-5">Có thể bạn cũng thích</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
