"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  PackageSearch,
  CheckCircle2,
  Clock,
  Truck,
  Plane,
  MapPin,
  ShieldCheck,
  Phone,
} from "lucide-react";
import {
  INSTOCK_TIMELINE_STEPS,
  ORDER_STATUS_MAP,
  PAYMENT_STATUS_MAP,
  PREORDER_TIMELINE_STEPS,
} from "@/lib/constants";
import { formatDateTimeVn, formatVnd } from "@/lib/format";

interface TrackedOrder {
  orderCode: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  orderKind: string;
  paymentMethod: string;
  totalVnd: number;
  depositDueVnd: number;
  paidAmountVnd: number;
  remainingVnd: number;
  paymentStatus?: string;
  status: string;
  trackingNumber?: string | null;
  carrier?: string | null;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    productImage?: string | null;
    variantName?: string | null;
    saleType: string;
    releaseDate?: string | null;
    quantity: number;
    unitPriceVnd: number;
  }[];
  statusLogs: {
    id: string;
    status: string;
    title: string;
    note?: string | null;
    createdAt: string;
  }[];
}

const DEMO_ORDERS = [
  { code: "NNN-202612-0001", phoneLast4: "5678", label: "NNN-202612-0001 (Pre-order)" },
  { code: "NNN-202612-0002", phoneLast4: "5678", label: "NNN-202612-0002 (Đang giao)" },
  { code: "NNN-202612-0003", phoneLast4: "4321", label: "NNN-202612-0003 (Chờ TT)" },
];

function TrackingContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";
  const initialPhone = searchParams.get("phone") || "";

  const [orderCode, setOrderCode] = useState(initialCode);
  const [phoneVerify, setPhoneVerify] = useState(initialPhone);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const performLookup = useCallback(async (code: string, phone: string) => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const qs = phone.trim() ? `?phone=${encodeURIComponent(phone.trim())}` : "";
      const res = await fetch(`/api/orders/${encodeURIComponent(trimmed)}${qs}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || "Không tìm thấy đơn hàng");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      performLookup(initialCode, initialPhone);
    }
  }, [initialCode, initialPhone, performLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(orderCode, phoneVerify);
  };

  const statusMeta = order
    ? ORDER_STATUS_MAP[order.status] || ORDER_STATUS_MAP.PENDING_PAYMENT
    : null;
  const paymentMeta = order
    ? PAYMENT_STATUS_MAP[order.paymentStatus || "UNPAID"] || PAYMENT_STATUS_MAP.UNPAID
    : null;
  const steps =
    order?.orderKind === "IN_STOCK"
      ? INSTOCK_TIMELINE_STEPS
      : PREORDER_TIMELINE_STEPS;
  const currentStepIdx = statusMeta?.stepIndex ?? 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="gallery-card p-7 sm:p-9 text-center space-y-5">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-alabaster border border-line px-3.5 py-1 text-xs font-semibold text-ink-muted">
          <Plane className="h-3.5 w-3.5 text-crimson-600" />
          Theo dõi hành trình Figure Nhật Bản → Việt Nam
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">
          Tra Cứu Đơn Hàng & Tiến Độ Hàng Về
        </h1>
        <p className="text-sm text-ink-muted max-w-xl mx-auto">
          Nhập chính xác <strong>Mã đơn hàng</strong> và <strong>4 số cuối SĐT đặt hàng</strong> để bảo mật thông tin người nhận (nếu bạn đã đăng nhập tài khoản đặt đơn thì chỉ cần nhập mã đơn).
        </p>

        <form onSubmit={handleSubmit} className="mx-auto grid max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-12">
          <div className="relative sm:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              type="text"
              required
              value={orderCode}
              onChange={(e) => setOrderCode(e.target.value.toUpperCase())}
              placeholder="Mã đơn (VD: NNN-202612-0001)"
              className="input-field pl-10 py-3 font-mono"
            />
          </div>
          <div className="relative sm:col-span-4">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              type="text"
              value={phoneVerify}
              onChange={(e) => setPhoneVerify(e.target.value)}
              placeholder="4 số cuối SĐT"
              className="input-field pl-10 py-3 font-mono"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary sm:col-span-2 py-3">
            {loading ? "Đang tìm..." : "Tra cứu"}
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-ink-subtle">
          <span>Thử nhanh đơn mẫu:</span>
          {DEMO_ORDERS.map((d) => (
            <button
              key={d.code}
              type="button"
              onClick={() => {
                setOrderCode(d.code);
                setPhoneVerify(d.phoneLast4);
                performLookup(d.code, d.phoneLast4);
              }}
              className="rounded-lg border border-line bg-alabaster px-2.5 py-1 font-mono font-semibold text-ink hover:border-crimson-500 hover:text-crimson-600 transition"
            >
              {d.code}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-1.5 text-[11px] text-emerald-700">
          <ShieldCheck className="h-3.5 w-3.5" />
          Thông tin địa chỉ và SĐT khách hàng được che bảo vệ khi tra cứu công khai
        </div>
      </div>

      {error && (
        <div className="gallery-card p-6 text-center text-sm font-semibold text-crimson-600">
          {error}
        </div>
      )}

      {order && statusMeta && (
        <div className="space-y-6">
          <div className="gallery-card p-6 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xl font-extrabold text-ink">
                    {order.orderCode}
                  </span>
                  <span
                    className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${statusMeta.badgeClass}`}
                  >
                    {statusMeta.label}
                  </span>
                  {paymentMeta && (
                    <span
                      className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${paymentMeta.badgeClass}`}
                    >
                      {paymentMeta.label}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs text-ink-muted">{statusMeta.description}</p>
              </div>
              <div className="text-right text-xs text-ink-subtle">
                <div>Ngày đặt: {formatDateTimeVn(order.createdAt)}</div>
                {order.trackingNumber && (
                  <div className="mt-1 font-mono font-bold text-ink inline-flex items-center gap-1">
                    <Truck className="h-3.5 w-3.5 text-crimson-600" />
                    {order.carrier || "Vận chuyển"}: {order.trackingNumber}
                  </div>
                )}
              </div>
            </div>

            {order.status !== "CANCELLED" && (
              <div className="overflow-x-auto pb-2">
                <div
                  className="grid min-w-[600px] gap-2"
                  style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
                >
                  {steps.map((st, idx) => {
                    const done = idx <= currentStepIdx;
                    const active = idx === currentStepIdx;
                    return (
                      <div key={st.key} className="relative flex flex-col items-center text-center">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                            done
                              ? "border-crimson-600 bg-crimson-600 text-white"
                              : "border-line bg-alabaster text-ink-subtle"
                          } ${active ? "ring-4 ring-crimson-100" : ""}`}
                        >
                          {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                        </div>
                        <div
                          className={`mt-2 text-xs font-bold ${
                            done ? "text-ink" : "text-ink-subtle"
                          }`}
                        >
                          {st.label}
                        </div>
                        <div className="text-[10px] text-ink-subtle">{st.sub}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl bg-alabaster border border-line p-4">
              <div>
                <div className="text-xs text-ink-subtle">Tổng giá trị đơn hàng</div>
                <div className="mt-0.5 font-mono text-lg font-extrabold text-ink">
                  {formatVnd(order.totalVnd)}
                </div>
              </div>
              <div>
                <div className="text-xs text-ink-subtle">Đã thanh toán / Đã cọc</div>
                <div className="mt-0.5 font-mono text-lg font-extrabold text-emerald-700">
                  {formatVnd(order.paidAmountVnd)}
                </div>
              </div>
              <div>
                <div className="text-xs text-ink-subtle">Còn lại cần thanh toán</div>
                <div className="mt-0.5 font-mono text-lg font-extrabold text-crimson-600">
                  {formatVnd(order.remainingVnd)}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6 gallery-card p-6 space-y-4">
              <h2 className="text-sm font-bold text-ink flex items-center gap-2">
                <Clock className="h-4 w-4 text-crimson-600" />
                Nhật ký hành trình chi tiết
              </h2>
              <div className="space-y-4 border-l-2 border-line pl-4 ml-2">
                {[...order.statusLogs].reverse().map((log, i) => (
                  <div key={log.id} className="relative">
                    <span
                      className={`absolute -left-[23px] top-1 h-3 w-3 rounded-full border-2 border-surface ${
                        i === 0 ? "bg-crimson-600" : "bg-zinc-400"
                      }`}
                    />
                    <div className="text-xs font-mono text-ink-subtle">
                      {formatDateTimeVn(log.createdAt)}
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-ink">{log.title}</div>
                    {log.note && (
                      <p className="mt-0.5 text-xs text-ink-muted">{log.note}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 gallery-card p-6 space-y-4">
              <h2 className="text-sm font-bold text-ink flex items-center gap-2">
                <PackageSearch className="h-4 w-4 text-crimson-600" />
                Chi tiết sản phẩm & Nhận hàng
              </h2>
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex gap-3 rounded-xl border border-line bg-alabaster p-3 text-xs">
                    {item.productImage && (
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="h-14 w-14 rounded-lg object-cover border border-line"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-ink line-clamp-2">{item.productName}</div>
                      <div className="text-ink-subtle mt-0.5">
                        SL: {item.quantity} {item.variantName ? `· ${item.variantName}` : ""}
                      </div>
                      {item.releaseDate && (
                        <div className="text-amber-700 font-medium mt-0.5">
                          Đợt hàng: {item.releaseDate}
                        </div>
                      )}
                    </div>
                    <div className="font-mono font-bold text-ink">
                      {formatVnd(item.unitPriceVnd * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-line pt-3 text-xs text-ink-muted space-y-1">
                <div className="font-bold text-ink flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-crimson-600" />
                  Người nhận: {order.customerName} ({order.customerPhone})
                </div>
                <p>{order.shippingAddress}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackingPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-12 text-sm text-ink-muted">Đang tải trang tra cứu...</div>}>
      <TrackingContent />
    </Suspense>
  );
}
