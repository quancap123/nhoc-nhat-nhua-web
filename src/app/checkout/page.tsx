"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  QrCode,
  Tag,
  Truck,
  ShieldCheck,
  ArrowRight,
  PackageSearch,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { formatVnd } from "@/lib/format";
import { buildVietQrUrl } from "@/lib/vietqr";

interface ShopConfig {
  domesticShipFeeVnd: number;
  freeShipThresholdVnd: number;
  bankBin: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountName: string;
}

interface CreatedOrder {
  orderCode: string;
  totalVnd: number;
  depositDueVnd: number;
  remainingVnd: number;
  paymentMethod: string;
  status: string;
}

export default function CheckoutPage() {
  const {
    items,
    subtotalVnd,
    immediateDueVnd,
    hasPreOrder,
    hasInStock,
    clearCart,
  } = useCart();
  const { user } = useAuth();

  const [config, setConfig] = useState<ShopConfig>({
    domesticShipFeeVnd: 35000,
    freeShipThresholdVnd: 2000000,
    bankBin: "970422",
    bankName: "MB Bank",
    bankAccountNumber: "0988686868",
    bankAccountName: "NHOC NHAT NHUA COLLECTIBLES",
  });

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "VIETQR_DEPOSIT" | "VIETQR_FULL" | "COD"
  >(hasPreOrder ? "VIETQR_DEPOSIT" : "VIETQR_FULL");

  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<{
    code: string;
    description: string;
    discountVnd: number;
  } | null>(null);
  const [voucherErr, setVoucherErr] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<CreatedOrder | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings/public", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.setting) setConfig(d.setting);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name || "");
      setCustomerPhone((prev) => prev || user.phone || "");
      setCustomerEmail((prev) => prev || user.email || "");
      setShippingAddress((prev) => prev || user.address || "");
    }
  }, [user]);

  useEffect(() => {
    if (hasPreOrder && paymentMethod === "COD") {
      setPaymentMethod("VIETQR_DEPOSIT");
    }
  }, [hasPreOrder, paymentMethod]);

  const shippingFee =
    subtotalVnd >= config.freeShipThresholdVnd || subtotalVnd === 0
      ? 0
      : config.domesticShipFeeVnd;
  const discountVnd = appliedVoucher?.discountVnd || 0;
  const grandTotal = Math.max(0, subtotalVnd - discountVnd + shippingFee);

  const dueToday =
    paymentMethod === "COD"
      ? 0
      : paymentMethod === "VIETQR_DEPOSIT" && hasPreOrder
        ? Math.min(grandTotal, immediateDueVnd)
        : grandTotal;
  const remainingLater = Math.max(0, grandTotal - dueToday);

  const handleApplyVoucher = async () => {
    setVoucherErr(null);
    if (!voucherInput.trim()) return;
    const preorderSubtotalVnd = items
      .filter((i) => i.saleType === "PRE_ORDER")
      .reduce((s, i) => s + i.unitPriceVnd * i.quantity, 0);
    const inStockSubtotalVnd = items
      .filter((i) => i.saleType === "IN_STOCK")
      .reduce((s, i) => s + i.unitPriceVnd * i.quantity, 0);

    const res = await fetch("/api/vouchers/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: voucherInput.trim(),
        subtotalVnd,
        preorderSubtotalVnd,
        inStockSubtotalVnd,
        hasPreOrder,
        hasInStock,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAppliedVoucher(null);
      setVoucherErr(data.error || "Mã không hợp lệ");
    } else {
      setAppliedVoucher({
        code: data.voucher.code,
        description: data.voucher.description,
        discountVnd: data.discountVnd,
      });
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          shippingAddress,
          note,
          paymentMethod,
          voucherCode: appliedVoucher?.code,
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
            paymentOption:
              paymentMethod === "VIETQR_FULL" ? "FULL" : i.paymentOption,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể đặt hàng");
      } else {
        setCreatedOrder(data.order);
        clearCart();
      }
    } catch {
      setError("Lỗi kết nối máy chủ");
    } finally {
      setSubmitting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  if (createdOrder) {
    const needsTransfer = createdOrder.paymentMethod !== "COD" && createdOrder.depositDueVnd > 0;
    const qrUrl = needsTransfer
      ? buildVietQrUrl({
          bankBin: config.bankBin,
          accountNumber: config.bankAccountNumber,
          accountName: config.bankAccountName,
          amount: createdOrder.depositDueVnd,
          addInfo: createdOrder.orderCode,
        })
      : "";

    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="gallery-card p-6 sm:p-9 space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-extrabold text-ink">
              Đặt hàng thành công!
            </h1>
            <p className="text-sm text-ink-muted">
              Mã đơn hàng của bạn:{" "}
              <span className="font-mono font-bold text-crimson-600 text-base">
                {createdOrder.orderCode}
              </span>
            </p>
          </div>

          {needsTransfer ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12 rounded-2xl border border-line bg-alabaster p-5 items-center">
              <div className="md:col-span-5 flex flex-col items-center">
                <div className="overflow-hidden rounded-2xl border border-line bg-white p-2 shadow-sm">
                  <img
                    src={qrUrl}
                    alt="Mã VietQR thanh toán"
                    className="w-56 h-auto object-contain"
                  />
                </div>
                <span className="mt-2 text-[11px] font-medium text-ink-subtle">
                  Quét mã bằng ứng dụng ngân hàng bất kỳ
                </span>
              </div>
              <div className="md:col-span-7 space-y-3 text-sm">
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-crimson-50 border border-crimson-200 px-2.5 py-1 text-xs font-bold text-crimson-700">
                  <QrCode className="h-3.5 w-3.5" />
                  Chuyển khoản VietQR tự động điền số tiền
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between border-b border-line pb-2">
                    <span className="text-ink-subtle">Ngân hàng</span>
                    <span className="font-bold text-ink">{config.bankName}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-line pb-2">
                    <span className="text-ink-subtle">Số tài khoản</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(config.bankAccountNumber)}
                      className="inline-flex items-center gap-1.5 font-mono font-bold text-ink hover:text-crimson-600"
                    >
                      {config.bankAccountNumber}
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex justify-between border-b border-line pb-2">
                    <span className="text-ink-subtle">Chủ tài khoản</span>
                    <span className="font-bold text-ink">{config.bankAccountName}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-line pb-2">
                    <span className="text-ink-subtle">Số tiền cần chuyển ngay</span>
                    <span className="font-mono text-base font-extrabold text-crimson-600">
                      {formatVnd(createdOrder.depositDueVnd)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-ink-subtle">Nội dung chuyển khoản</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(createdOrder.orderCode)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-2.5 py-1 font-mono font-bold text-white hover:bg-crimson-600"
                    >
                      {createdOrder.orderCode}
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {copiedText && (
                  <p className="text-xs font-semibold text-emerald-700">
                    Đã sao chép: {copiedText}
                  </p>
                )}
                {createdOrder.totalVnd - createdOrder.depositDueVnd > 0 && (
                  <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                    Số tiền còn lại{" "}
                    <strong className="font-mono">
                      {formatVnd(createdOrder.totalVnd - createdOrder.depositDueVnd)}
                    </strong>{" "}
                    chỉ cần thanh toán khi hàng về kho Việt Nam.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
              Đơn hàng COD của bạn đã được xác nhận! Tổng thanh toán khi nhận hàng:{" "}
              <strong className="font-mono">{formatVnd(createdOrder.totalVnd)}</strong>.
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href={`/tracking?code=${encodeURIComponent(createdOrder.orderCode)}&phone=${encodeURIComponent(customerPhone.replace(/\D/g, "").slice(-4))}`}
              className="btn-primary"
            >
              <PackageSearch className="h-4 w-4" />
              Theo dõi hành trình đơn này
            </Link>
            <Link href="/products" className="btn-outline">
              Tiếp tục khám phá Figure
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="gallery-card p-10 space-y-4">
          <h1 className="text-xl font-bold text-ink">Giỏ hàng đang trống</h1>
          <p className="text-sm text-ink-muted">
            Hãy thêm sản phẩm vào giỏ trước khi tiến hành thanh toán.
          </p>
          <Link href="/products" className="btn-primary">
            Quay lại cửa hàng
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="font-mono text-xs uppercase tracking-widest text-crimson-600 font-semibold">
          お会計 · Thanh toán & Đặt cọc
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-ink">Hoàn tất đơn hàng</h1>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Customer & Payment */}
        <div className="lg:col-span-7 space-y-6">
          <div className="gallery-card p-6 space-y-4">
            <h2 className="text-base font-bold text-ink">1. Thông tin người nhận</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-ink-muted">Họ tên người nhận *</label>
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
                <label className="text-xs font-semibold text-ink-muted">Số điện thoại *</label>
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
              <label className="text-xs font-semibold text-ink-muted">
                Email nhận thông báo hành trình (tuỳ chọn)
              </label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="email@domain.com"
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-ink-muted">Địa chỉ nhận hàng *</label>
              <input
                type="text"
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-ink-muted">Ghi chú cho shop</label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Giữ nguyên hộp carton nâu, giao giờ hành chính..."
                className="input-field mt-1"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="gallery-card p-6 space-y-4">
            <h2 className="text-base font-bold text-ink">2. Phương thức thanh toán</h2>
            <div className="space-y-3">
              {hasPreOrder && (
                <label
                  className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition ${
                    paymentMethod === "VIETQR_DEPOSIT"
                      ? "border-crimson-600 bg-crimson-50/50 ring-1 ring-crimson-600"
                      : "border-line bg-surface hover:border-zinc-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "VIETQR_DEPOSIT"}
                    onChange={() => setPaymentMethod("VIETQR_DEPOSIT")}
                    className="mt-1 accent-crimson-600"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-ink">
                        Chuyển khoản VietQR — Đặt cọc Pre-order
                      </span>
                      <span className="font-mono text-sm font-bold text-crimson-600">
                        {formatVnd(Math.min(grandTotal, immediateDueVnd))}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Chỉ thanh toán tiền cọc hôm nay để giữ suất chính hãng. Phần còn lại thanh toán khi hàng về kho VN.
                    </p>
                  </div>
                </label>
              )}

              <label
                className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition ${
                  paymentMethod === "VIETQR_FULL"
                    ? "border-crimson-600 bg-crimson-50/50 ring-1 ring-crimson-600"
                    : "border-line bg-surface hover:border-zinc-400"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "VIETQR_FULL"}
                  onChange={() => setPaymentMethod("VIETQR_FULL")}
                  className="mt-1 accent-crimson-600"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-ink">
                      Chuyển khoản VietQR — Thanh toán đủ 100%
                    </span>
                    <span className="font-mono text-sm font-bold text-ink">
                      {formatVnd(grandTotal)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Tự động sinh mã QR {config.bankName} đúng số tiền và mã đơn. Ưu tiên xử lý nhanh nhất.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3.5 rounded-2xl border p-4 transition ${
                  hasPreOrder
                    ? "opacity-50 cursor-not-allowed bg-zinc-50 border-line"
                    : paymentMethod === "COD"
                      ? "cursor-pointer border-crimson-600 bg-crimson-50/50 ring-1 ring-crimson-600"
                      : "cursor-pointer border-line bg-surface hover:border-zinc-400"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  disabled={hasPreOrder}
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                  className="mt-1 accent-crimson-600"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-ink">
                      Thanh toán khi nhận hàng (COD)
                    </span>
                    <Truck className="h-4 w-4 text-ink-subtle" />
                  </div>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {hasPreOrder
                      ? "Không áp dụng COD toàn bộ cho đơn có sản phẩm Pre-order (cần cọc trước qua VietQR)."
                      : "Chỉ áp dụng cho hàng có sẵn tại kho Việt Nam. Kiểm tra hộp bên ngoài trước khi nhận."}
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Summary & Voucher */}
        <div className="lg:col-span-5">
          <div className="gallery-card p-6 sticky top-24 space-y-5">
            <h2 className="text-base font-bold text-ink border-b border-line pb-3">
              Sản phẩm ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.key} className="flex gap-3 text-xs">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-14 rounded-xl border border-line object-cover shrink-0 bg-[#F5F4F0]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-ink line-clamp-2">{item.name}</div>
                    <div className="text-ink-subtle mt-0.5">
                      SL: {item.quantity} {item.variantName ? `· ${item.variantName}` : ""}
                    </div>
                  </div>
                  <div className="font-mono font-bold text-ink shrink-0">
                    {formatVnd(item.unitPriceVnd * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            {/* Voucher */}
            <div className="border-t border-line pt-4 space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                    placeholder="Mã giảm giá (VD: PREORDER5)"
                    className="input-field pl-9 py-2 text-xs font-mono uppercase"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyVoucher}
                  className="btn-ink py-2 px-4 text-xs shrink-0"
                >
                  Áp dụng
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[10px]">
                {["NHOCNEW", "PREORDER5", "FREESHIP", "COLLECTOR200"].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setVoucherInput(code)}
                    className="rounded-md border border-dashed border-zinc-300 bg-alabaster px-2 py-0.5 font-mono text-ink-muted hover:border-crimson-500 hover:text-crimson-600"
                  >
                    {code}
                  </button>
                ))}
              </div>
              {voucherErr && <p className="text-xs text-crimson-600">{voucherErr}</p>}
              {appliedVoucher && (
                <div className="flex items-center justify-between rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800">
                  <span>
                    Đã áp dụng <strong className="font-mono">{appliedVoucher.code}</strong>
                  </span>
                  <span className="font-mono font-bold">
                    -{formatVnd(appliedVoucher.discountVnd)}
                  </span>
                </div>
              )}
            </div>

            {/* Totals */}
            <div className="border-t border-line pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-ink-muted">
                <span>Tạm tính</span>
                <span className="font-mono">{formatVnd(subtotalVnd)}</span>
              </div>
              {discountVnd > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Giảm giá Voucher</span>
                  <span className="font-mono font-semibold">-{formatVnd(discountVnd)}</span>
                </div>
              )}
              <div className="flex justify-between text-ink-muted">
                <span>Phí ship chống sốc 2 lớp</span>
                <span className="font-mono">
                  {shippingFee === 0 ? "Miễn phí" : formatVnd(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-ink pt-2 border-t border-line">
                <span>Tổng giá trị đơn hàng</span>
                <span className="font-mono">{formatVnd(grandTotal)}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="font-bold text-ink">
                  {paymentMethod === "COD" ? "Thanh toán hôm nay" : "Cần chuyển khoản ngay"}
                </span>
                <span className="font-mono text-2xl font-extrabold text-crimson-600">
                  {formatVnd(dueToday)}
                </span>
              </div>
              {remainingLater > 0 && (
                <div className="flex justify-between rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                  <span>
                    {paymentMethod === "COD"
                      ? "Thanh toán COD khi nhận hàng"
                      : "Còn lại khi hàng về kho VN"}
                  </span>
                  <span className="font-mono font-bold">{formatVnd(remainingLater)}</span>
                </div>
              )}
            </div>

            {error && (
              <div className="rounded-xl border border-crimson-200 bg-crimson-50 px-3.5 py-2.5 text-xs font-semibold text-crimson-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3.5 text-sm"
            >
              {submitting ? "Đang tạo đơn hàng..." : "Xác nhận đặt hàng"}
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-ink-subtle">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Bảo lưu 100% tiền cọc · Cam kết chính hãng Nhật Bản
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
