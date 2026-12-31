"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calculator,
  Globe,
  CheckCircle2,
  Send,
  ExternalLink,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PROXY_SITES } from "@/lib/constants";
import { calculateProxyEstimate } from "@/lib/pricing";
import { formatJpy, formatVnd } from "@/lib/format";
import { useAuth } from "@/context/AuthContext";

interface ShopConfig {
  jpyRateVnd: number;
  proxyServiceFeePercent: number;
  jpToVnShipPerKgVnd: number;
  hotline: string;
}

export default function OrderNhatPage() {
  const { user } = useAuth();
  const [config, setConfig] = useState<ShopConfig>({
    jpyRateVnd: 175,
    proxyServiceFeePercent: 5,
    jpToVnShipPerKgVnd: 220000,
    hotline: "0909 686 899",
  });

  const [sourceSite, setSourceSite] = useState<(typeof PROXY_SITES)[number]["id"]>("MERCARI");
  const [productUrl, setProductUrl] = useState("");
  const [itemName, setItemName] = useState("");
  const [priceJpy, setPriceJpy] = useState(12500);
  const [domesticShipJpy, setDomesticShipJpy] = useState(0);
  const [estimatedWeightKg, setEstimatedWeightKg] = useState(0.8);
  const [quantity, setQuantity] = useState(1);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerNote, setCustomerNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdRequest, setCreatedRequest] = useState<{
    requestCode: string;
    estimatedTotalVnd: number;
    depositRequiredVnd: number;
    itemName: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/settings/public", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.setting) {
          setConfig({
            jpyRateVnd: d.setting.jpyRateVnd,
            proxyServiceFeePercent: d.setting.proxyServiceFeePercent,
            jpToVnShipPerKgVnd: d.setting.jpToVnShipPerKgVnd,
            hotline: d.setting.hotline,
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name || "");
      setCustomerPhone((prev) => prev || user.phone || "");
      setCustomerEmail((prev) => prev || user.email || "");
    }
  }, [user]);

  const estimate = useMemo(
    () =>
      calculateProxyEstimate({
        priceJpy,
        domesticShipJpy,
        estimatedWeightKg,
        quantity,
        jpyRateVnd: config.jpyRateVnd,
        serviceFeePercent: config.proxyServiceFeePercent,
        jpToVnShipPerKgVnd: config.jpToVnShipPerKgVnd,
      }),
    [priceJpy, domesticShipJpy, estimatedWeightKg, quantity, config]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/proxy-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          sourceSite,
          productUrl,
          itemName,
          priceJpy: Number(priceJpy),
          domesticShipJpy: Number(domesticShipJpy),
          estimatedWeightKg: Number(estimatedWeightKg),
          quantity: Number(quantity),
          customerNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể gửi yêu cầu");
      } else {
        setCreatedRequest({
          requestCode: data.request.requestCode,
          estimatedTotalVnd: data.request.estimatedTotalVnd,
          depositRequiredVnd: data.request.depositRequiredVnd,
          itemName: data.request.itemName,
        });
      }
    } catch {
      setError("Lỗi kết nối máy chủ");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="rounded-3xl border border-line bg-surface p-7 sm:p-9 shadow-gallery">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-bold text-indigo-700">
              <Globe className="h-3.5 w-3.5" />
              Dịch vụ Order Hộ & Săn Hàng Nhật Bản Trực Tiếp
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
              Order Theo Link Nhật & Tính Giá Yên Tự Động
            </h1>
            <p className="text-sm text-ink-muted">
              Dán link từ Mercari, AmiAmi, Yahoo! Auctions, Mandarake hoặc Amazon JP. Shop kiểm tra uy tín người bán, săn hàng ngay trong 15 phút và vận chuyển đường bay về Việt Nam.
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-alabaster p-4 text-right min-w-[210px]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
              Tỷ giá Nhật cập nhật hôm nay
            </div>
            <div className="mt-1 font-mono text-2xl font-extrabold text-crimson-600">
              1 JPY = {config.jpyRateVnd}đ
            </div>
            <div className="mt-1 text-[11px] text-ink-muted">
              Công mua {config.proxyServiceFeePercent}% · Ship {formatVnd(config.jpToVnShipPerKgVnd)}/kg
            </div>
          </div>
        </div>
      </div>

      {createdRequest ? (
        <div className="gallery-card p-8 max-w-2xl mx-auto text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-extrabold text-ink">
            Đã tiếp nhận yêu cầu Order Nhật!
          </h2>
          <p className="text-sm text-ink-muted">
            Mã yêu cầu của bạn là{" "}
            <strong className="font-mono text-crimson-600">{createdRequest.requestCode}</strong>.
            Đội ngũ Nhóc Nhặt Nhựa sẽ kiểm tra link sản phẩm và chốt báo giá chính xác qua Zalo / SĐT trong vòng 15–30 phút.
          </p>
          <div className="rounded-2xl border border-line bg-alabaster p-4 text-left text-sm space-y-1.5">
            <div className="flex justify-between">
              <span className="text-ink-muted">Sản phẩm:</span>
              <span className="font-semibold text-ink">{createdRequest.itemName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Tổng giá dự kiến về tay:</span>
              <span className="font-mono font-bold text-ink">
                {formatVnd(createdRequest.estimatedTotalVnd)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Mức cọc đề xuất (50%):</span>
              <span className="font-mono font-bold text-crimson-600">
                {formatVnd(createdRequest.depositRequiredVnd)}
              </span>
            </div>
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setCreatedRequest(null);
                setProductUrl("");
                setItemName("");
                setCustomerNote("");
              }}
              className="btn-outline"
            >
              Gửi thêm link khác
            </button>
            <Link href="/account" className="btn-primary">
              Xem lịch sử Order hộ
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Form */}
          <div className="lg:col-span-7 gallery-card p-6 sm:p-7 space-y-6">
            <div>
              <h2 className="text-base font-bold text-ink mb-3">
                1. Chọn sàn mua sắm Nhật Bản
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {PROXY_SITES.map((site) => (
                  <button
                    key={site.id}
                    type="button"
                    onClick={() => setSourceSite(site.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      sourceSite === site.id
                        ? "border-ink bg-ink text-white"
                        : "border-line bg-alabaster text-ink hover:border-zinc-400"
                    }`}
                  >
                    <div className="text-xs font-bold">{site.label}</div>
                    <div
                      className={`mt-0.5 text-[10px] line-clamp-1 ${
                        sourceSite === site.id ? "text-zinc-300" : "text-ink-subtle"
                      }`}
                    >
                      {site.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-base font-bold text-ink">2. Thông tin link & giá Yên</h2>
              <div>
                <label className="text-xs font-semibold text-ink-muted">
                  Đường link sản phẩm Nhật *
                </label>
                <input
                  type="url"
                  required
                  value={productUrl}
                  onChange={(e) => setProductUrl(e.target.value)}
                  placeholder="https://jp.mercari.com/item/m123456789 hoặc https://www.amiami.com/..."
                  className="input-field mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-ink-muted">
                  Tên sản phẩm / Phiên bản cần mua *
                </label>
                <input
                  type="text"
                  required
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="VD: Nendoroid Gojo Satoru #1528 (2nd Fullbox không gãy khớp)"
                  className="input-field mt-1"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-xs font-semibold text-ink-muted">Giá web (JPY) *</label>
                  <input
                    type="number"
                    min={100}
                    required
                    value={priceJpy}
                    onChange={(e) => setPriceJpy(Number(e.target.value) || 0)}
                    className="input-field mt-1 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-muted">Ship nội địa JP (¥)</label>
                  <input
                    type="number"
                    min={0}
                    value={domesticShipJpy}
                    onChange={(e) => setDomesticShipJpy(Number(e.target.value) || 0)}
                    className="input-field mt-1 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-muted">Nặng dự kiến (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    min={0.1}
                    max={30}
                    value={estimatedWeightKg}
                    onChange={(e) => setEstimatedWeightKg(Number(e.target.value) || 0.5)}
                    className="input-field mt-1 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-muted">Số lượng</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                    className="input-field mt-1 font-mono"
                  />
                </div>
              </div>
              <p className="text-[11px] text-ink-subtle">
                Gợi ý cân nặng trung bình: Nendoroid ~0.4kg · Figma ~0.5kg · Scale 1/7 ~1.1–1.5kg · MG Gunpla ~1.2kg.
              </p>
            </div>

            <div className="space-y-4 border-t border-line pt-5">
              <h2 className="text-base font-bold text-ink">3. Thông tin liên hệ báo giá</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-ink-muted">Họ tên của bạn *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nguyễn Minh Khôi"
                    className="input-field mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-muted">Số điện thoại / Zalo *</label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="0912345678"
                    className="input-field mt-1"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-ink-muted">Email (tuỳ chọn)</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="email@domain.com"
                  className="input-field mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-ink-muted">
                  Ghi chú cho người mua tại Nhật (VD: yêu cầu kiểm hộp, mức giá đấu tối đa...)
                </label>
                <textarea
                  rows={3}
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="Nhờ shop kiểm tra kỹ xem seller có bao gồm đủ phụ kiện & mặt thay thế không..."
                  className="input-field mt-1"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-crimson-200 bg-crimson-50 px-4 py-3 text-xs font-semibold text-crimson-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3.5 text-sm"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Đang gửi yêu cầu..." : "Gửi yêu cầu báo giá Order Nhật"}
            </button>
          </div>

          {/* Right Live Calculator Breakdown */}
          <div className="lg:col-span-5 space-y-5">
            <div className="gallery-card p-6 sticky top-24 space-y-5">
              <div className="flex items-center gap-2.5 border-b border-line pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-crimson-50 text-crimson-600 border border-crimson-100">
                  <Calculator className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-ink">Bảng Ước Tính Giá Về Tay</h3>
                  <p className="text-xs text-ink-subtle">Tự động cập nhật theo tỷ giá {config.jpyRateVnd}đ/¥</p>
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-ink-muted">
                  <span>
                    Tiền hàng ({formatJpy(priceJpy * quantity)} × {config.jpyRateVnd}đ)
                  </span>
                  <span className="font-mono font-semibold text-ink">
                    {formatVnd(estimate.merchandiseVnd)}
                  </span>
                </div>
                <div className="flex justify-between text-ink-muted">
                  <span>Ship nội địa Nhật ({formatJpy(domesticShipJpy)})</span>
                  <span className="font-mono font-semibold text-ink">
                    {formatVnd(estimate.domesticShipVnd)}
                  </span>
                </div>
                <div className="flex justify-between text-ink-muted">
                  <span>Phí công mua hộ ({config.proxyServiceFeePercent}%)</span>
                  <span className="font-mono font-semibold text-ink">
                    {formatVnd(estimate.serviceFeeVnd)}
                  </span>
                </div>
                <div className="flex justify-between text-ink-muted">
                  <span>
                    Cước bay JP → VN ({(estimatedWeightKg * quantity).toFixed(1)}kg ×{" "}
                    {formatVnd(config.jpToVnShipPerKgVnd)})
                  </span>
                  <span className="font-mono font-semibold text-ink">
                    {formatVnd(estimate.intlShipVnd)}
                  </span>
                </div>
              </div>

              <div className="border-t border-line pt-4 space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-bold text-ink">Tổng dự kiến về kho VN</span>
                  <span className="font-mono text-2xl font-extrabold text-crimson-600">
                    {formatVnd(estimate.estimatedTotalVnd)}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-amber-900 inline-flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                    Cọc chốt đơn đề xuất (50%)
                  </span>
                  <span className="font-mono font-bold text-amber-900">
                    {formatVnd(estimate.suggestedDepositVnd)}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-alabaster border border-line p-4 text-xs text-ink-muted space-y-2">
                <div className="font-bold text-ink flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Lưu ý minh bạch khi Order hộ Nhật
                </div>
                <p>
                  • Cân nặng thực tế sẽ được cân lại bằng cân điện tử khi hàng về tới kho Việt Nam và tính chuẩn theo đơn giá{" "}
                  <strong className="font-mono text-ink">{formatVnd(config.jpToVnShipPerKgVnd)}/kg</strong>.
                </p>
                <p>
                  • Hàng Mercari / Yahoo Auctions shop mua siêu tốc ngay sau khi bạn chuyển cọc để tránh bị người khác chốt mất.
                </p>
                <div className="pt-1 flex items-center gap-1 text-indigo-700 font-semibold">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Hotline/Zalo hỗ trợ săn hàng gấp: {config.hotline}
                </div>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
