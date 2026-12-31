"use client";

import React, { useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { ProductCard, ProductCardData } from "./ProductCard";

interface FilterOption {
  id: string;
  slug: string;
  name: string;
}

interface CatalogClientProps {
  products: ProductCardData[];
  categories: FilterOption[];
  brands: FilterOption[];
  series: FilterOption[];
}

const SCALES = ["1/6", "1/7", "1/8", "1/12", "1/100", "1/144", "Non-scale", "Mini"];

export function CatalogClient({
  products,
  categories,
  brands,
  series,
}: CatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentSaleType = searchParams.get("saleType") || "";
  const currentCategory = searchParams.get("category") || "";
  const currentBrand = searchParams.get("brand") || "";
  const currentSeries = searchParams.get("series") || "";
  const currentScale = searchParams.get("scale") || "";
  const currentSort = searchParams.get("sort") || "featured";
  const currentSearch = searchParams.get("search") || "";

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.push(`/products?${params.toString()}`);
  };

  const resetFilters = () => {
    router.push("/products");
  };

  const activeFilterCount = useMemo(() => {
    return [
      currentSaleType,
      currentCategory,
      currentBrand,
      currentSeries,
      currentScale,
      currentSearch,
    ].filter(Boolean).length;
  }, [
    currentSaleType,
    currentCategory,
    currentBrand,
    currentSeries,
    currentScale,
    currentSearch,
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-crimson-600">
            コレクション · Danh mục sản phẩm
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            {currentSaleType === "PRE_ORDER"
              ? "Sản phẩm Pre-order Chính Hãng"
              : currentSaleType === "IN_STOCK"
                ? "Figure & Đồ Chơi Sẵn Kho Việt Nam"
                : "Tất Cả Figure & Đồ Chơi Nhật"}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Tìm thấy <strong className="font-mono text-ink">{products.length}</strong> sản phẩm phù hợp
            {currentSearch ? ` cho từ khóa "${currentSearch}"` : ""}.
          </p>
        </div>

        {/* Sort & SaleType Quick Tabs */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-line bg-surface p-1 text-xs font-semibold">
            {[
              { value: "", label: "Tất cả" },
              { value: "IN_STOCK", label: "Sẵn kho" },
              { value: "PRE_ORDER", label: "Pre-order" },
            ].map((tab) => (
              <button
                key={tab.value || "all"}
                type="button"
                onClick={() => updateParam("saleType", tab.value)}
                className={`rounded-lg px-3 py-1.5 transition ${
                  currentSaleType === tab.value
                    ? "bg-ink text-white"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            value={currentSort}
            onChange={(e) => updateParam("sort", e.target.value)}
            className="rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink outline-none focus:border-ink"
          >
            <option value="featured">Sắp xếp: Nổi bật</option>
            <option value="newest">Mới nhất</option>
            <option value="price_asc">Giá: Thấp đến Cao</option>
            <option value="price_desc">Giá: Cao đến Thấp</option>
            <option value="deadline">Pre-order sắp đóng sổ</option>
          </select>
        </div>
      </div>

      {/* Main Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="gallery-card p-5 space-y-5 sticky top-24">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-ink">
                <SlidersHorizontal className="h-4 w-4 text-crimson-600" />
                Bộ lọc Sưu tầm
              </div>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-crimson-600 hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  Xóa lọc ({activeFilterCount})
                </button>
              )}
            </div>

            {/* Search within catalog */}
            <div>
              <label className="text-xs font-semibold text-ink-muted">Tìm theo tên / mã SKU</label>
              <div className="relative mt-1.5">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
                <input
                  type="text"
                  defaultValue={currentSearch}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      updateParam("search", (e.target as HTMLInputElement).value.trim());
                    }
                  }}
                  placeholder="Nhập từ khóa + Enter..."
                  className="input-field pl-9 py-2 text-xs"
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-ink-subtle mb-2">
                Dòng sản phẩm
              </div>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => updateParam("category", "")}
                  className={`w-full text-left rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    !currentCategory
                      ? "bg-crimson-50 text-crimson-700 font-semibold"
                      : "text-ink-muted hover:bg-alabaster hover:text-ink"
                  }`}
                >
                  Tất cả danh mục
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => updateParam("category", c.slug)}
                    className={`w-full text-left rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      currentCategory === c.slug
                        ? "bg-crimson-50 text-crimson-700 font-semibold"
                        : "text-ink-muted hover:bg-alabaster hover:text-ink"
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Brand */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-ink-subtle mb-2">
                Hãng Nhật Bản
              </div>
              <select
                value={currentBrand}
                onChange={(e) => updateParam("brand", e.target.value)}
                className="input-field py-2 text-xs"
              >
                <option value="">Tất cả hãng</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.slug}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Series */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-ink-subtle mb-2">
                Series / Anime / Game
              </div>
              <select
                value={currentSeries}
                onChange={(e) => updateParam("series", e.target.value)}
                className="input-field py-2 text-xs"
              >
                <option value="">Tất cả Series</option>
                {series.map((s) => (
                  <option key={s.id} value={s.slug}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Scale */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-ink-subtle mb-2">
                Tỉ lệ (Scale)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SCALES.map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => updateParam("scale", currentScale === sc ? "" : sc)}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-medium transition ${
                      currentScale === sc
                        ? "border-ink bg-ink text-white"
                        : "border-line bg-alabaster text-ink-muted hover:border-ink"
                    }`}
                  >
                    {sc}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {products.length === 0 ? (
            <div className="gallery-card p-12 text-center">
              <Filter className="mx-auto h-10 w-10 text-ink-subtle mb-3" />
              <h3 className="text-base font-bold text-ink">
                Không tìm thấy sản phẩm nào khớp bộ lọc
              </h3>
              <p className="mt-1 text-sm text-ink-muted">
                Bạn có thể đặt lại bộ lọc hoặc sử dụng dịch vụ Order hộ theo link Nhật nếu mẫu này chưa có trên kệ.
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <button type="button" onClick={resetFilters} className="btn-outline">
                  Đặt lại bộ lọc
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
