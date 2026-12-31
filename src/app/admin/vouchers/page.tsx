"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Tag } from "lucide-react";
import { formatVnd } from "@/lib/format";

interface Voucher {
  id: string;
  code: string;
  description: string;
  discountType: string;
  discountValue: number;
  maxDiscountVnd?: number | null;
  minOrderVnd: number;
  applicableTo: string;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
}

export default function AdminVouchersPage() {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"FIXED" | "PERCENT">("FIXED");
  const [discountValue, setDiscountValue] = useState(100000);
  const [minOrderVnd, setMinOrderVnd] = useState(1000000);
  const [applicableTo, setApplicableTo] = useState<"ALL" | "IN_STOCK" | "PRE_ORDER">("ALL");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/vouchers", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setVouchers(d.vouchers || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/vouchers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        description,
        discountType,
        discountValue: Number(discountValue),
        minOrderVnd: Number(minOrderVnd),
        applicableTo,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Không thể tạo voucher");
    } else {
      setCode("");
      setDescription("");
      await load();
    }
  };

  const toggleActive = async (v: Voucher) => {
    await fetch("/api/admin/vouchers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: v.id, isActive: !v.isActive }),
    });
    await load();
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Quản lý Mã giảm giá (Voucher)</h1>
        <p className="text-xs text-ink-muted">
          Tạo mã ưu đãi riêng cho đơn hàng có sẵn, đơn Pre-order hoặc toàn shop.
        </p>
      </div>

      <form onSubmit={handleCreate} className="gallery-card p-5 space-y-4 text-xs">
        <div className="font-bold text-sm text-ink flex items-center gap-2">
          <Plus className="h-4 w-4 text-crimson-600" />
          Tạo mã giảm giá mới
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="font-semibold text-ink-muted">Mã Voucher *</label>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="VD: AKIBA100"
              className="input-field mt-1 text-xs font-mono uppercase"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="font-semibold text-ink-muted">Mô tả ưu đãi *</label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Giảm 100.000đ cho đơn sưu tầm Scale Figure"
              className="input-field mt-1 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="font-semibold text-ink-muted">Kiểu giảm</label>
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value as "FIXED" | "PERCENT")}
              className="input-field mt-1 text-xs"
            >
              <option value="FIXED">Giảm tiền (VNĐ)</option>
              <option value="PERCENT">Giảm theo %</option>
            </select>
          </div>
          <div>
            <label className="font-semibold text-ink-muted">Giá trị giảm</label>
            <input
              type="number"
              required
              value={discountValue}
              onChange={(e) => setDiscountValue(Number(e.target.value))}
              className="input-field mt-1 text-xs font-mono"
            />
          </div>
          <div>
            <label className="font-semibold text-ink-muted">Đơn tối thiểu (VNĐ)</label>
            <input
              type="number"
              value={minOrderVnd}
              onChange={(e) => setMinOrderVnd(Number(e.target.value))}
              className="input-field mt-1 text-xs font-mono"
            />
          </div>
          <div>
            <label className="font-semibold text-ink-muted">Áp dụng cho</label>
            <select
              value={applicableTo}
              onChange={(e) => setApplicableTo(e.target.value as "ALL" | "IN_STOCK" | "PRE_ORDER")}
              className="input-field mt-1 text-xs"
            >
              <option value="ALL">Tất cả đơn</option>
              <option value="PRE_ORDER">Chỉ Pre-order</option>
              <option value="IN_STOCK">Chỉ Hàng sẵn</option>
            </select>
          </div>
        </div>
        {error && <p className="text-crimson-600 font-semibold">{error}</p>}
        <button type="submit" className="btn-primary py-2 text-xs">
          Tạo Voucher
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {vouchers.map((v) => (
          <div key={v.id} className="gallery-card p-5 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-crimson-600" />
                <span className="font-mono text-base font-extrabold text-ink">{v.code}</span>
                <span className="rounded bg-alabaster border border-line px-1.5 py-0.5 text-[10px] font-bold text-ink-muted">
                  {v.applicableTo}
                </span>
              </div>
              <p className="text-xs text-ink-muted">{v.description}</p>
              <div className="text-[11px] font-mono text-ink-subtle">
                Giảm:{" "}
                <strong className="text-crimson-600">
                  {v.discountType === "PERCENT"
                    ? `${v.discountValue}%`
                    : formatVnd(v.discountValue)}
                </strong>{" "}
                · Tối thiểu {formatVnd(v.minOrderVnd)} · Đã dùng {v.usedCount}/{v.usageLimit}
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleActive(v)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold border ${
                v.isActive
                  ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                  : "bg-zinc-100 border-zinc-200 text-zinc-500"
              }`}
            >
              {v.isActive ? "Đang bật" : "Đã tắt"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
