"use client";

import React, { useEffect, useState } from "react";
import { Save, CheckCircle2 } from "lucide-react";

interface ShopSettingForm {
  shopName: string;
  jpyRateVnd: number;
  proxyServiceFeePercent: number;
  jpToVnShipPerKgVnd: number;
  domesticShipFeeVnd: number;
  freeShipThresholdVnd: number;
  bankBin: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountName: string;
  hotline: string;
  zaloUrl: string;
  address: string;
  announcementBar: string;
}

export default function AdminSettingsPage() {
  const [form, setForm] = useState<ShopSettingForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.setting) setForm(d.setting);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setSavedMsg(false);
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setSavedMsg(true);
    }
    setSaving(false);
  };

  if (!form) {
    return <div className="text-sm text-ink-muted">Đang tải cấu hình shop...</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">
          Cài đặt Tỷ giá Yên (JPY), Cước vận chuyển & Tài khoản VietQR
        </h1>
        <p className="text-xs text-ink-muted mt-0.5">
          Thay đổi tại đây sẽ cập nhật ngay lập tức cho Máy tính Order Nhật, Thanh toán VietQR và thanh thông báo đầu trang.
        </p>
      </div>

      <div className="gallery-card p-6 space-y-4">
        <h2 className="text-sm font-bold text-ink border-b border-line pb-2">
          1. Tỷ giá Nhật Bản & Phí vận chuyển
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="font-semibold text-ink-muted">Tỷ giá 1 JPY sang VNĐ *</label>
            <input
              type="number"
              required
              value={form.jpyRateVnd}
              onChange={(e) => setForm({ ...form, jpyRateVnd: Number(e.target.value) })}
              className="input-field mt-1 font-mono font-bold"
            />
          </div>
          <div>
            <label className="font-semibold text-ink-muted">Phí công mua hộ (%)</label>
            <input
              type="number"
              step="0.5"
              value={form.proxyServiceFeePercent}
              onChange={(e) =>
                setForm({ ...form, proxyServiceFeePercent: Number(e.target.value) })
              }
              className="input-field mt-1 font-mono"
            />
          </div>
          <div>
            <label className="font-semibold text-ink-muted">Cước bay JP → VN (VNĐ/kg)</label>
            <input
              type="number"
              value={form.jpToVnShipPerKgVnd}
              onChange={(e) =>
                setForm({ ...form, jpToVnShipPerKgVnd: Number(e.target.value) })
              }
              className="input-field mt-1 font-mono"
            />
          </div>
          <div>
            <label className="font-semibold text-ink-muted">Phí ship nội địa VN (VNĐ)</label>
            <input
              type="number"
              value={form.domesticShipFeeVnd}
              onChange={(e) =>
                setForm({ ...form, domesticShipFeeVnd: Number(e.target.value) })
              }
              className="input-field mt-1 font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="font-semibold text-ink-muted">Ngưỡng Freeship nội địa (VNĐ)</label>
            <input
              type="number"
              value={form.freeShipThresholdVnd}
              onChange={(e) =>
                setForm({ ...form, freeShipThresholdVnd: Number(e.target.value) })
              }
              className="input-field mt-1 font-mono"
            />
          </div>
        </div>
      </div>

      <div className="gallery-card p-6 space-y-4">
        <h2 className="text-sm font-bold text-ink border-b border-line pb-2">
          2. Thông tin Ngân hàng nhận cọc VietQR (Napas)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="font-semibold text-ink-muted">Mã BIN ngân hàng (VD: 970422 MB, 970436 VCB, 970407 TCB)</label>
            <input
              type="text"
              value={form.bankBin}
              onChange={(e) => setForm({ ...form, bankBin: e.target.value })}
              className="input-field mt-1 font-mono"
            />
          </div>
          <div>
            <label className="font-semibold text-ink-muted">Tên ngân hàng hiển thị</label>
            <input
              type="text"
              value={form.bankName}
              onChange={(e) => setForm({ ...form, bankName: e.target.value })}
              className="input-field mt-1"
            />
          </div>
          <div>
            <label className="font-semibold text-ink-muted">Số tài khoản</label>
            <input
              type="text"
              value={form.bankAccountNumber}
              onChange={(e) => setForm({ ...form, bankAccountNumber: e.target.value })}
              className="input-field mt-1 font-mono"
            />
          </div>
          <div>
            <label className="font-semibold text-ink-muted">Tên chủ tài khoản (không dấu in hoa)</label>
            <input
              type="text"
              value={form.bankAccountName}
              onChange={(e) => setForm({ ...form, bankAccountName: e.target.value })}
              className="input-field mt-1 font-mono uppercase"
            />
          </div>
        </div>
      </div>

      <div className="gallery-card p-6 space-y-4">
        <h2 className="text-sm font-bold text-ink border-b border-line pb-2">
          3. Thanh thông báo & Liên hệ
        </h2>
        <div className="space-y-3 text-xs">
          <div>
            <label className="font-semibold text-ink-muted">Nội dung thanh thông báo đầu trang</label>
            <input
              type="text"
              value={form.announcementBar}
              onChange={(e) => setForm({ ...form, announcementBar: e.target.value })}
              className="input-field mt-1"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-ink-muted">Hotline / Zalo</label>
              <input
                type="text"
                value={form.hotline}
                onChange={(e) => setForm({ ...form, hotline: e.target.value })}
                className="input-field mt-1"
              />
            </div>
            <div>
              <label className="font-semibold text-ink-muted">Địa chỉ kho / Showroom</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="input-field mt-1"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button type="submit" disabled={saving} className="btn-primary px-6 py-3">
          <Save className="h-4 w-4" />
          {saving ? "Đang lưu cấu hình..." : "Lưu cài đặt Shop"}
        </button>
        {savedMsg && (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Đã lưu và áp dụng trên toàn website!
          </span>
        )}
      </div>
    </form>
  );
}
