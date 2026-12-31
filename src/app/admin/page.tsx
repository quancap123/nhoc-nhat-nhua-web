"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Wallet,
  Clock,
  Package,
  Globe,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { formatDateTimeVn, formatVnd } from "@/lib/format";
import {
  ORDER_STATUS_MAP,
  PAYMENT_STATUS_MAP,
  PROXY_STATUS_MAP,
} from "@/lib/constants";

interface DashboardData {
  stats: {
    totalOrderValue: number;
    totalCollectedVnd: number;
    totalReceivableVnd: number;
    totalOrders: number;
    pendingPaymentCount: number;
    productCount: number;
    preorderProductCount: number;
    pendingProxyCount: number;
  };
  recentOrders: {
    id: string;
    orderCode: string;
    customerName: string;
    totalVnd: number;
    paidAmountVnd: number;
    remainingVnd: number;
    paymentStatus: string;
    status: string;
    orderKind: string;
    createdAt: string;
  }[];
  recentProxyRequests: {
    id: string;
    requestCode: string;
    customerName: string;
    sourceSite: string;
    itemName: string;
    estimatedTotalVnd: number;
    status: string;
  }[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch("/api/admin/stats", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d));
  }, []);

  if (!data) {
    return <div className="text-sm text-ink-muted">Đang tải báo cáo tổng quan...</div>;
  }

  const { stats } = data;

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Bảng điều khiển Nhóc Nhặt Nhựa</h1>
          <p className="text-xs text-ink-muted mt-0.5">
            Theo dõi doanh thu, tiền cọc Pre-order, công nợ hàng về và yêu cầu Order Nhật.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/orders" className="btn-primary text-xs py-2">
            Duyệt đơn & Cọc ({stats.pendingPaymentCount})
          </Link>
          <Link href="/admin/products" className="btn-outline text-xs py-2">
            + Thêm sản phẩm
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="gallery-card p-5">
          <div className="flex items-center justify-between text-xs text-ink-subtle">
            <span>Đã thực thu (Cọc + Đủ)</span>
            <Wallet className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold text-emerald-700">
            {formatVnd(stats.totalCollectedVnd)}
          </div>
          <div className="mt-1 text-[11px] text-ink-subtle">
            Tổng GMV: {formatVnd(stats.totalOrderValue)}
          </div>
        </div>

        <div className="gallery-card p-5">
          <div className="flex items-center justify-between text-xs text-ink-subtle">
            <span>Công nợ chờ hàng về / COD</span>
            <TrendingUp className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold text-amber-700">
            {formatVnd(stats.totalReceivableVnd)}
          </div>
          <div className="mt-1 text-[11px] text-ink-subtle">
            {stats.totalOrders} đơn đang hoạt động
          </div>
        </div>

        <div className="gallery-card p-5">
          <div className="flex items-center justify-between text-xs text-ink-subtle">
            <span>Đơn chờ xác nhận tiền</span>
            <Clock className="h-4 w-4 text-crimson-600" />
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold text-crimson-600">
            {stats.pendingPaymentCount}
          </div>
          <div className="mt-1 text-[11px] text-ink-subtle">
            Cần đối soát VietQR & chốt Nhật
          </div>
        </div>

        <div className="gallery-card p-5">
          <div className="flex items-center justify-between text-xs text-ink-subtle">
            <span>Order Link Nhật chờ xử lý</span>
            <Globe className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold text-indigo-700">
            {stats.pendingProxyCount}
          </div>
          <div className="mt-1 text-[11px] text-ink-subtle">
            {stats.productCount} SP ({stats.preorderProductCount} Pre-order)
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="gallery-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <Package className="h-4 w-4 text-crimson-600" />
            Đơn hàng gần nhất
          </h2>
          <Link
            href="/admin/orders"
            className="text-xs font-bold text-crimson-600 hover:underline inline-flex items-center gap-1"
          >
            Quản lý tất cả <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line text-ink-subtle uppercase">
              <tr>
                <th className="py-2.5 pr-4">Mã đơn</th>
                <th className="py-2.5 pr-4">Khách hàng</th>
                <th className="py-2.5 pr-4">Tổng đơn</th>
                <th className="py-2.5 pr-4">Đã thu / Còn lại</th>
                <th className="py-2.5 pr-4">Trạng thái</th>
                <th className="py-2.5">Ngày tạo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.recentOrders.map((o) => {
                const st = ORDER_STATUS_MAP[o.status] || ORDER_STATUS_MAP.PENDING_PAYMENT;
                const pst = PAYMENT_STATUS_MAP[o.paymentStatus] || PAYMENT_STATUS_MAP.UNPAID;
                return (
                  <tr key={o.id} className="hover:bg-alabaster/70">
                    <td className="py-3 pr-4 font-mono font-bold text-ink">{o.orderCode}</td>
                    <td className="py-3 pr-4 font-medium text-ink">{o.customerName}</td>
                    <td className="py-3 pr-4 font-mono font-semibold">{formatVnd(o.totalVnd)}</td>
                    <td className="py-3 pr-4 font-mono">
                      <span className="text-emerald-700 font-semibold">{formatVnd(o.paidAmountVnd)}</span>
                      {" / "}
                      <span className="text-crimson-600">{formatVnd(o.remainingVnd)}</span>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex flex-wrap gap-1">
                        <span className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${st.badgeClass}`}>
                          {st.shortLabel}
                        </span>
                        <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${pst.badgeClass}`}>
                          {pst.label}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 text-ink-subtle">{formatDateTimeVn(o.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Proxy Orders */}
      <div className="gallery-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <Globe className="h-4 w-4 text-indigo-600" />
            Yêu cầu Order hộ Link Nhật mới nhất
          </h2>
          <Link
            href="/admin/proxy-orders"
            className="text-xs font-bold text-indigo-600 hover:underline inline-flex items-center gap-1"
          >
            Báo giá & Xử lý <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {data.recentProxyRequests.map((req) => {
            const st = PROXY_STATUS_MAP[req.status] || PROXY_STATUS_MAP.SUBMITTED;
            return (
              <div
                key={req.id}
                className="rounded-2xl border border-line bg-alabaster p-4 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-ink">
                    {req.requestCode} · {req.sourceSite}
                  </span>
                  <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${st.badgeClass}`}>
                    {st.label}
                  </span>
                </div>
                <div className="font-semibold text-ink line-clamp-1">{req.itemName}</div>
                <div className="flex justify-between text-ink-subtle">
                  <span>Khách: {req.customerName}</span>
                  <span className="font-mono font-bold text-ink">
                    ~{formatVnd(req.estimatedTotalVnd)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
