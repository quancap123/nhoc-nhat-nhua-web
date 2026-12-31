"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Plus,
  X,
  ArrowLeftRight,
  Pencil,
  Upload,
  Eye,
  EyeOff,
  Search,
  FolderPlus,
} from "lucide-react";
import { formatVnd } from "@/lib/format";

interface Option {
  id: string;
  name: string;
}

interface AdminVariant {
  id: string;
  name: string;
  priceDeltaVnd: number;
  stock: number;
  isDefault: boolean;
}

interface AdminProduct {
  id: string;
  slug: string;
  sku: string;
  name: string;
  subtitle?: string | null;
  saleType: string;
  priceVnd: number;
  priceJpy?: number | null;
  depositPercent: number;
  releaseDate?: string | null;
  releaseQuarter?: string | null;
  scale?: string | null;
  heightCm?: string | null;
  stock: number;
  preorderSlots: number;
  preorderBooked: number;
  isActive: boolean;
  description: string;
  categoryId: string;
  brandId: string;
  seriesId: string;
  brand: Option;
  category: Option;
  series: Option;
  images: { url: string }[];
  variants: AdminVariant[];
}

const STUDIO_IMAGES = [
  { label: "Scale Cyber Samurai", url: "/images/products/scale-samurai.jpg" },
  { label: "Scale Elf Mage", url: "/images/products/scale-mage.jpg" },
  { label: "Nendoroid Neko Cafe", url: "/images/products/nendoroid-maid.jpg" },
  { label: "Nendoroid Shinobi", url: "/images/products/nendoroid-ninja.jpg" },
  { label: "Gunpla MGEX Mecha", url: "/images/products/gunpla-mecha.jpg" },
  { label: "Figma Tactical Action", url: "/images/products/figma-action.jpg" },
  { label: "Resin Crimson Dragon", url: "/images/products/resin-dragon.jpg" },
  { label: "Ichiban Kuji Thunder", url: "/images/products/prize-shonen.jpg" },
  { label: "Shiba & Maneki Blindbox", url: "/images/products/blindbox-gacha.jpg" },
];

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<Option[]>([]);
  const [brands, setBrands] = useState<Option[]>([]);
  const [series, setSeries] = useState<Option[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showTaxonomyModal, setShowTaxonomyModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Product Form State
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [saleType, setSaleType] = useState<"IN_STOCK" | "PRE_ORDER">("PRE_ORDER");
  const [priceVnd, setPriceVnd] = useState(2500000);
  const [priceJpy, setPriceJpy] = useState(13500);
  const [depositPercent, setDepositPercent] = useState(30);
  const [releaseDate, setReleaseDate] = useState("08/2027");
  const [releaseQuarter, setReleaseQuarter] = useState("Q3/2027");
  const [scale, setScale] = useState("1/7");
  const [heightCm, setHeightCm] = useState("24.0 cm");
  const [stock, setStock] = useState(5);
  const [preorderSlots, setPreorderSlots] = useState(20);
  const [categoryId, setCategoryId] = useState("");
  const [brandId, setBrandId] = useState("");
  const [seriesId, setSeriesId] = useState("");
  const [imageUrl, setImageUrl] = useState(STUDIO_IMAGES[0].url);
  const [editVariants, setEditVariants] = useState<AdminVariant[]>([]);
  const [description, setDescription] = useState(
    "Figure chính hãng Nhật Bản nguyên seal, đóng gói 2 lớp chống sốc bảo vệ góc hộp tuyệt đối."
  );

  // Taxonomy Form State
  const [taxType, setTaxType] = useState<"category" | "brand" | "series">("brand");
  const [taxName, setTaxName] = useState("");
  const [taxNameJp, setTaxNameJp] = useState("");
  const [taxMsg, setTaxMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
    const res = await fetch(`/api/admin/products${qs}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products || []);
      setCategories(data.categories || []);
      setBrands(data.brands || []);
      setSeries(data.series || []);
      setCategoryId((prev) => prev || data.categories?.[0]?.id || "");
      setBrandId((prev) => prev || data.brands?.[0]?.id || "");
      setSeriesId((prev) => prev || data.series?.[0]?.id || "");
    }
  }, [search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingId(null);
    setError(null);
    setName("");
    setSku("");
    setSaleType("PRE_ORDER");
    setPriceVnd(2500000);
    setPriceJpy(13500);
    setDepositPercent(30);
    setReleaseDate("08/2027");
    setReleaseQuarter("Q3/2027");
    setScale("1/7");
    setHeightCm("24.0 cm");
    setStock(5);
    setPreorderSlots(20);
    setImageUrl(STUDIO_IMAGES[0].url);
    setEditVariants([]);
    setDescription(
      "Figure chính hãng Nhật Bản nguyên seal, đóng gói 2 lớp chống sốc bảo vệ góc hộp tuyệt đối."
    );
    setShowModal(true);
  };

  const openEditModal = (p: AdminProduct) => {
    setEditingId(p.id);
    setError(null);
    setName(p.name);
    setSku(p.sku);
    setSaleType(p.saleType === "IN_STOCK" ? "IN_STOCK" : "PRE_ORDER");
    setPriceVnd(p.priceVnd);
    setPriceJpy(p.priceJpy || 0);
    setDepositPercent(p.depositPercent);
    setReleaseDate(p.releaseDate || "");
    setReleaseQuarter(p.releaseQuarter || "Q3/2027");
    setScale(p.scale || "1/7");
    setHeightCm(p.heightCm || "");
    setStock(p.stock);
    setPreorderSlots(p.preorderSlots);
    setCategoryId(p.categoryId);
    setBrandId(p.brandId);
    setSeriesId(p.seriesId);
    setImageUrl(p.images[0]?.url || STUDIO_IMAGES[0].url);
    setEditVariants(p.variants ? p.variants.map((v) => ({ ...v })) : []);
    setDescription(p.description);
    setShowModal(true);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload ảnh thất bại");
      } else {
        setImageUrl(data.url);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        name,
        sku,
        saleType,
        priceVnd: Number(priceVnd),
        priceJpy: Number(priceJpy) || null,
        depositPercent: Number(depositPercent) || 30,
        releaseDate: saleType === "IN_STOCK" ? "Sẵn kho VN" : releaseDate,
        releaseQuarter: saleType === "IN_STOCK" ? null : releaseQuarter,
        scale,
        heightCm,
        stock: saleType === "IN_STOCK" ? Number(stock) : 0,
        preorderSlots: saleType === "PRE_ORDER" ? Number(preorderSlots) : 0,
        categoryId,
        brandId,
        seriesId,
        imageUrl,
        description,
        ...(editingId && editVariants.length > 0 ? { variants: editVariants } : {}),
      };

      const url = editingId ? `/api/admin/products/${editingId}` : "/api/admin/products";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể lưu sản phẩm");
      } else {
        setShowModal(false);
        await loadData();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleSaleType = async (p: AdminProduct) => {
    const nextType = p.saleType === "PRE_ORDER" ? "IN_STOCK" : "PRE_ORDER";
    await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        saleType: nextType,
        stock: nextType === "IN_STOCK" ? Math.max(5, p.stock) : 0,
        releaseDate: nextType === "IN_STOCK" ? "Sẵn kho VN" : "Q3/2027",
      }),
    });
    await loadData();
  };

  const toggleActive = async (p: AdminProduct) => {
    await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !p.isActive }),
    });
    await loadData();
  };

  const handleAddTaxonomy = async (e: React.FormEvent) => {
    e.preventDefault();
    setTaxMsg(null);
    const res = await fetch("/api/admin/taxonomy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: taxType, name: taxName, nameJp: taxNameJp }),
    });
    const data = await res.json();
    if (!res.ok) {
      setTaxMsg(data.error || "Lỗi tạo mới");
    } else {
      setTaxName("");
      setTaxNameJp("");
      setTaxMsg("Đã thêm thành công!");
      await loadData();
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Quản lý Sản phẩm Figure</h1>
          <p className="text-xs text-ink-muted">
            Tổng {products.length} sản phẩm · Hỗ trợ chỉnh sửa, tải ảnh từ máy tính và ẩn/hiện bảo toàn lịch sử đơn hàng.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTaxMsg(null);
              setShowTaxonomyModal(true);
            }}
            className="btn-outline text-xs py-2"
          >
            <FolderPlus className="h-4 w-4" />
            Thêm Hãng / Danh mục / Series
          </button>
          <button type="button" onClick={openCreateModal} className="btn-primary text-xs py-2">
            <Plus className="h-4 w-4" />
            Thêm Figure mới
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="gallery-card p-3.5">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên Figure hoặc mã SKU..."
            className="input-field pl-9 py-2 text-xs"
          />
        </div>
      </div>

      <div className="gallery-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-alabaster text-ink-subtle uppercase">
              <tr>
                <th className="px-4 py-3">Sản phẩm</th>
                <th className="px-4 py-3">Loại / Trạng thái</th>
                <th className="px-4 py-3">Giá bán</th>
                <th className="px-4 py-3">Kho / Suất PO</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => (
                <tr key={p.id} className={`hover:bg-alabaster/60 ${!p.isActive ? "opacity-55" : ""}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.images[0]?.url || "/images/products/scale-samurai.jpg"}
                        alt=""
                        className="h-12 w-12 rounded-xl border border-line object-cover shrink-0 bg-[#F5F4F0]"
                      />
                      <div>
                        <div className="font-bold text-ink line-clamp-1">{p.name}</div>
                        <div className="text-ink-subtle font-mono text-[11px]">
                          {p.sku} · {p.brand.name} · {p.scale}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 space-y-1">
                    {p.saleType === "PRE_ORDER" ? (
                      <span className="inline-block rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 font-bold text-amber-800">
                        PRE-ORDER · {p.releaseDate}
                      </span>
                    ) : (
                      <span className="inline-block rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-bold text-emerald-800">
                        SẴN KHO VN
                      </span>
                    )}
                    {!p.isActive && (
                      <span className="ml-1 inline-block rounded-md bg-zinc-200 px-1.5 py-0.5 text-[10px] font-bold text-zinc-700">
                        Đang ẩn
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-ink">
                    {formatVnd(p.priceVnd)}
                    {p.saleType === "PRE_ORDER" && (
                      <div className="text-[10px] font-normal text-amber-700">
                        Cọc {p.depositPercent}%
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono">
                    {p.saleType === "PRE_ORDER"
                      ? `${p.preorderBooked}/${p.preorderSlots} suất`
                      : `${p.stock} sp`}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-ink hover:border-ink"
                      >
                        <Pencil className="h-3 w-3" />
                        Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSaleType(p)}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2 py-1.5 text-[11px] font-semibold text-ink hover:border-ink"
                        title="Chuyển Pre-order ↔ Sẵn kho"
                      >
                        <ArrowLeftRight className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleActive(p)}
                        className="rounded-lg border border-line p-1.5 text-ink-subtle hover:border-crimson-300 hover:text-crimson-600"
                        title={p.isActive ? "Ẩn sản phẩm khỏi cửa hàng" : "Hiện lại sản phẩm"}
                      >
                        {p.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5 text-emerald-600" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="gallery-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-lg font-extrabold text-ink">
                {editingId ? "Chỉnh sửa thông tin Figure" : "Thêm sản phẩm Figure mới"}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1 text-ink-muted hover:bg-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="font-semibold text-ink-muted">Tên sản phẩm *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="VD: Nendoroid #2600 Fern: Magic Staff Ver."
                    className="input-field mt-1 text-xs"
                  />
                </div>
                <div>
                  <label className="font-semibold text-ink-muted">Mã SKU *</label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingId)}
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="GSC-ND-2600"
                    className="input-field mt-1 text-xs font-mono disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-ink-muted">Loại bán</label>
                  <select
                    value={saleType}
                    onChange={(e) => setSaleType(e.target.value as "IN_STOCK" | "PRE_ORDER")}
                    className="input-field mt-1 text-xs"
                  >
                    <option value="PRE_ORDER">Pre-order đặt cọc</option>
                    <option value="IN_STOCK">Hàng có sẵn VN</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-ink-muted">Giá bán (VNĐ) *</label>
                  <input
                    type="number"
                    required
                    value={priceVnd}
                    onChange={(e) => setPriceVnd(Number(e.target.value))}
                    className="input-field mt-1 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-ink-muted">Giá gốc Nhật (JPY)</label>
                  <input
                    type="number"
                    value={priceJpy}
                    onChange={(e) => setPriceJpy(Number(e.target.value))}
                    className="input-field mt-1 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-ink-muted">Danh mục</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="input-field mt-1 text-xs"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-ink-muted">Hãng Nhật</label>
                  <select
                    value={brandId}
                    onChange={(e) => setBrandId(e.target.value)}
                    className="input-field mt-1 text-xs"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-ink-muted">Series Anime/Game</label>
                  <select
                    value={seriesId}
                    onChange={(e) => setSeriesId(e.target.value)}
                    className="input-field mt-1 text-xs"
                  >
                    {series.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="font-semibold text-ink-muted">Tỉ lệ (Scale)</label>
                  <input
                    type="text"
                    value={scale}
                    onChange={(e) => setScale(e.target.value)}
                    className="input-field mt-1 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-ink-muted">Chiều cao</label>
                  <input
                    type="text"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="input-field mt-1 text-xs"
                  />
                </div>
                {saleType === "PRE_ORDER" ? (
                  <>
                    <div>
                      <label className="font-semibold text-ink-muted">% Cọc</label>
                      <input
                        type="number"
                        value={depositPercent}
                        onChange={(e) => setDepositPercent(Number(e.target.value))}
                        className="input-field mt-1 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-ink-muted">Phát hành / Suất</label>
                      <div className="flex gap-1 mt-1">
                        <input
                          type="text"
                          value={releaseDate}
                          onChange={(e) => setReleaseDate(e.target.value)}
                          placeholder="08/2027"
                          className="input-field text-xs"
                        />
                        <input
                          type="number"
                          value={preorderSlots}
                          onChange={(e) => setPreorderSlots(Number(e.target.value))}
                          className="input-field w-16 text-xs font-mono"
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="font-semibold text-ink-muted">Tồn kho VN</label>
                    <input
                      type="number"
                      value={stock}
                      onChange={(e) => setStock(Number(e.target.value))}
                      className="input-field mt-1 text-xs font-mono"
                    />
                  </div>
                )}
              </div>

              {/* Image Upload + Studio Presets */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-ink-muted">Ảnh sản phẩm (Upload thật hoặc chọn ảnh Studio)</label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-ink px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-crimson-600">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Đang tải lên..." : "Upload JPG/PNG/WebP"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleUploadImage}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-line bg-alabaster p-2.5">
                  <img src={imageUrl} alt="Preview" className="h-14 w-14 rounded-lg object-cover border border-line" />
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="input-field text-xs font-mono"
                    placeholder="/uploads/... hoặc /images/products/..."
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {STUDIO_IMAGES.map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setImageUrl(img.url)}
                      className={`flex items-center gap-2 rounded-xl border p-1.5 text-left ${
                        imageUrl === img.url
                          ? "border-crimson-600 bg-crimson-50"
                          : "border-line bg-alabaster"
                      }`}
                    >
                      <img src={img.url} alt="" className="h-8 w-8 rounded-lg object-cover" />
                      <span className="truncate text-[11px] font-medium">{img.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {editingId && editVariants.length > 0 && (
                <div className="space-y-2 rounded-xl border border-line bg-alabaster p-3">
                  <div className="font-semibold text-ink">
                    Tồn kho & chênh lệch giá theo từng phiên bản
                  </div>
                  <div className="space-y-2">
                    {editVariants.map((v, idx) => (
                      <div key={v.id} className="grid grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          value={v.name}
                          onChange={(e) => {
                            const next = [...editVariants];
                            next[idx] = { ...next[idx], name: e.target.value };
                            setEditVariants(next);
                          }}
                          className="input-field col-span-6 py-1.5 text-xs"
                        />
                        <input
                          type="number"
                          value={v.priceDeltaVnd}
                          title="Chênh lệch giá (VNĐ)"
                          onChange={(e) => {
                            const next = [...editVariants];
                            next[idx] = { ...next[idx], priceDeltaVnd: Number(e.target.value) };
                            setEditVariants(next);
                          }}
                          className="input-field col-span-3 py-1.5 text-xs font-mono"
                          placeholder="+/- đ"
                        />
                        <input
                          type="number"
                          min={0}
                          value={v.stock}
                          title="Tồn kho phiên bản"
                          onChange={(e) => {
                            const next = [...editVariants];
                            next[idx] = { ...next[idx], stock: Number(e.target.value) };
                            setEditVariants(next);
                          }}
                          className="input-field col-span-3 py-1.5 text-xs font-mono"
                          placeholder="SL kho"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="font-semibold text-ink-muted">Mô tả sản phẩm</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input-field mt-1 text-xs"
                />
              </div>

              {error && <p className="text-crimson-600 font-semibold">{error}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline text-xs">
                  Hủy
                </button>
                <button type="submit" disabled={saving} className="btn-primary text-xs">
                  {saving ? "Đang lưu..." : editingId ? "Lưu chỉnh sửa" : "Tạo sản phẩm"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Taxonomy Modal */}
      {showTaxonomyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="gallery-card w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-base font-extrabold text-ink">Thêm Danh mục / Hãng / Series</h2>
              <button
                type="button"
                onClick={() => setShowTaxonomyModal(false)}
                className="rounded-lg p-1 text-ink-muted hover:bg-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddTaxonomy} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-ink-muted">Loại mục</label>
                <select
                  value={taxType}
                  onChange={(e) => setTaxType(e.target.value as "category" | "brand" | "series")}
                  className="input-field mt-1 text-xs"
                >
                  <option value="brand">Hãng sản xuất Nhật (Brand)</option>
                  <option value="category">Danh mục sản phẩm (Category)</option>
                  <option value="series">Series Anime / Game</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-ink-muted">Tên hiển thị *</label>
                <input
                  type="text"
                  required
                  value={taxName}
                  onChange={(e) => setTaxName(e.target.value)}
                  placeholder="VD: FREEing, Demon Slayer, Resin Statue..."
                  className="input-field mt-1 text-xs"
                />
              </div>
              {taxType !== "brand" && (
                <div>
                  <label className="font-semibold text-ink-muted">Tên tiếng Nhật (tuỳ chọn)</label>
                  <input
                    type="text"
                    value={taxNameJp}
                    onChange={(e) => setTaxNameJp(e.target.value)}
                    placeholder="VD: 鬼滅の刃"
                    className="input-field mt-1 text-xs"
                  />
                </div>
              )}
              {taxMsg && <p className="font-semibold text-emerald-700">{taxMsg}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowTaxonomyModal(false)} className="btn-outline text-xs">
                  Đóng
                </button>
                <button type="submit" className="btn-primary text-xs">
                  Thêm mới
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
