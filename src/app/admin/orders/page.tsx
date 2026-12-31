"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Search, Truck, RefreshCw } from "lucide-react";
import {
  ALLOWED_ORDER_STATUS_TRANSITIONS,
  ORDER_STATUS_MAP,
  PAYMENT_STATUS_MAP,
} from "@/lib/constants";
import { formatDateTimeVn, formatVnd } from "@/lib/format";

interface AdminOrder {
  id: string;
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
  paymentStatus: string;
  status: string;
  trackingNumber?: string | null;
  carrier?: string | null;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    variantName?: string | null;
    quantity: number;
    saleType: string;
  }[];
}

const ALL_STATUSES = Object.values(ORDER_STATUS_MAP);

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [nextStatus, setNextStatus] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [carrier, setCarrier] = useState("Giao Hàng Nhanh");
  const [logNote, setLogNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    const params = new URLSearchParams();
    if (filterStatus !== "ALL") params.set("status", filterStatus);
    if (search.trim()) params.set("search", search.trim());
    const res = await fetch(`/api/admin/orders?${params.toString()}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders || []);
    }
  }, [filterStatus, search]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleQuickAction = async (
    order: AdminOrder,
    action: "CONFIRM_DEPOSIT" | "CONFIRM_FULL_PAYMENT"
  ) => {
    setSaving(true);
    setUpdateError(null);
    try {
      // Send only `action` so payment updates work at any fulfillment stage
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const d = await res.json();
      if (!res.ok) {
        setUpdateError(d.error || "Không thể cập nhật thanh toán");
      } else {
        await loadOrders();
        if (selectedOrder?.id === order.id) {
          setSelectedOrder(d.order);
          setNextStatus(d.order.status);
        }
      }
    } catch {
      setUpdateError("Lỗi kết nối máy chủ khi ghi nhận thanh toán");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSaving(true);
    setUpdateError(null);
    const res = await fetch(`/api/admin/orders/${selectedOrder.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: nextStatus,
        trackingNumber: trackingNumber.trim() || null,
        carrier: carrier.trim() || null,
        logNote: logNote.trim() || undefined,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setSelectedOrder(d.order);
      setLogNote("");
      await loadOrders();
    } else {
      setUpdateError(d.error || "Không thể cập nhật trạng thái");
    }
    setSaving(false);
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">
            Quản lý Đơn hàng & Hành trình Nhật–Việt
          </h1>
          <p className="text-xs text-ink-muted">
            Xác nhận cọc VietQR, chốt hàng tại Nhật, tất toán khi hàng về kho VN và gắn mã vận đơn.
          </p>
        </div>
        <button type="button" onClick={loadOrders} className="btn-outline py-2 text-xs">
          <RefreshCw className="h-3.5 w-3.5" />
          Làm mới
        </button>
      </div>

      {/* Filters */}
      <div className="gallery-card p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo mã đơn NNN-, tên khách, SĐT..."
            className="input-field pl-9 py-2 text-xs"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="input-field w-auto py-2 text-xs font-semibold"
        >
          <option value="ALL">Tất cả trạng thái</option>
          {ALL_STATUSES.map((s) => (
            <option key={s.code} value={s.code}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Error banner for quick payment or status updates */}
      {updateError && (
        <div className="rounded-xl border border-crimson-200 bg-crimson-50 px-4 py-3 text-xs font-semibold text-crimson-700">
          {updateError}
        </div>
      )}

      {/* Orders List + Right Inspector */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7 space-y-3">
          {orders.map((o) => {
            const st = ORDER_STATUS_MAP[o.status] || ORDER_STATUS_MAP.PENDING_PAYMENT;
            const pst = PAYMENT_STATUS_MAP[o.paymentStatus] || PAYMENT_STATUS_MAP.UNPAID;
            const isSelected = selectedOrder?.id === o.id;
            return (
              <div
                key={o.id}
                onClick={() => {
                  setSelectedOrder(o);
                  setNextStatus(o.status);
                  setTrackingNumber(o.trackingNumber || "");
                  setCarrier(o.carrier || "Giao Hàng Nhanh");
                  setUpdateError(null);
                }}
                className={`gallery-card p-4 cursor-pointer transition space-y-2.5 ${
                  isSelected ? "border-crimson-600 ring-1 ring-crimson-600" : "hover:border-zinc-400"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-sm text-ink">{o.orderCode}</span>
                    <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-bold text-ink-muted">
                      {o.orderKind}
                    </span>
                    <span className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${st.badgeClass}`}>
                      {st.shortLabel}
                    </span>
                    <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${pst.badgeClass}`}>
                      {pst.label}
                    </span>
                  </div>
                  <span className="text-[11px] text-ink-subtle">{formatDateTimeVn(o.createdAt)}</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-semibold text-ink">{o.customerName}</span> ·{" "}
                    <span className="font-mono text-ink-muted">{o.customerPhone}</span>
                    <div className="text-ink-subtle mt-0.5 line-clamp-1">
                      {o.items.map((i) => `${i.productName} (×${i.quantity})`).join(", ")}
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="font-bold text-ink">{formatVnd(o.totalVnd)}</div>
                    <div className="text-[11px]">
                      <span className="text-emerald-700">Thu: {formatVnd(o.paidAmountVnd)}</span> ·{" "}
                      <span className="text-crimson-600">Nợ: {formatVnd(o.remainingVnd)}</span>
                    </div>
                  </div>
                </div>

                {/* Quick Payment Buttons */}
                {o.remainingVnd > 0 && o.status !== "CANCELLED" && (
                  <div className="flex flex-wrap gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                    {o.paidAmountVnd < o.depositDueVnd && o.depositDueVnd < o.totalVnd && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleQuickAction(o, "CONFIRM_DEPOSIT")}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Xác nhận đã nhận cọc ({formatVnd(o.depositDueVnd)})
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleQuickAction(o, "CONFIRM_FULL_PAYMENT")}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Xác nhận đã thu đủ ({formatVnd(o.totalVnd)})
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          {orders.length === 0 && (
            <div className="gallery-card p-8 text-center text-sm text-ink-muted">
              Không có đơn hàng nào khớp bộ lọc.
            </div>
          )}
        </div>

        {/* Right Panel: Update Milestone */}
        <div className="xl:col-span-5">
          {selectedOrder ? (
            <form
              onSubmit={handleUpdateOrder}
              className="gallery-card p-5 sticky top-6 space-y-4"
            >
              <div className="border-b border-line pb-3">
                <div className="font-mono text-base font-extrabold text-ink">
                  Cập nhật đơn {selectedOrder.orderCode}
                </div>
                <div className="text-xs text-ink-muted mt-0.5">
                  {selectedOrder.customerName} — {selectedOrder.shippingAddress}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-ink-muted">
                  Chuyển trạng thái hành trình Nhật–Việt
                </label>
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  className="input-field mt-1 text-xs font-semibold"
                >
                  {(ALLOWED_ORDER_STATUS_TRANSITIONS[selectedOrder.status] || [selectedOrder.status]).map((code) => {
                    const s = ORDER_STATUS_MAP[code];
                    if (!s) return null;
                    return (
                      <option key={s.code} value={s.code}>
                        {s.label}
                      </option>
                    );
                  })}
                </select>
                {updateError && (
                  <p className="mt-1.5 text-xs font-semibold text-crimson-600">{updateError}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-ink-muted">Đơn vị vận chuyển</label>
                  <input
                    type="text"
                    value={carrier}
                    onChange={(e) => setCarrier(e.target.value)}
                    placeholder="GHN / GHTK / Viettel Post"
                    className="input-field mt-1 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-muted">Mã vận đơn</label>
                  <input
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="VD: GHN88291045VN"
                    className="input-field mt-1 text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-ink-muted">
                  Ghi chú hiển thị trên Timeline khách hàng
                </label>
                <textarea
                  rows={3}
                  value={logNote}
                  onChange={(e) => setLogNote(e.target.value)}
                  placeholder="VD: Kiện hàng đã xuất kho Tokyo chuyến bay ngày 29/12, dự kiến về kho HCM sau 5 ngày..."
                  className="input-field mt-1 text-xs"
                />
              </div>

              <button type="submit" disabled={saving} className="btn-primary w-full py-2.5 text-xs">
                <Truck className="h-4 w-4" />
                {saving ? "Đang lưu..." : "Cập nhật hành trình đơn hàng"}
              </button>
            </form>
          ) : (
            <div className="gallery-card p-8 text-center text-xs text-ink-subtle">
              Chọn một đơn hàng bên trái để cập nhật mốc hành trình Nhật–Việt, xác nhận cọc hoặc gắn mã vận đơn.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
