"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ExternalLink, Save } from "lucide-react";
import { PROXY_STATUS_MAP } from "@/lib/constants";
import { formatDateTimeVn, formatJpy, formatVnd, safeExternalUrl } from "@/lib/format";

interface ProxyOrder {
  id: string;
  requestCode: string;
  customerName: string;
  customerPhone: string;
  sourceSite: string;
  productUrl: string;
  itemName: string;
  priceJpy: number;
  domesticShipJpy: number;
  estimatedWeightKg: number;
  quantity: number;
  estimatedTotalVnd: number;
  quotedTotalVnd?: number | null;
  depositRequiredVnd?: number | null;
  status: string;
  customerNote?: string | null;
  adminNote?: string | null;
  createdAt: string;
}

export default function AdminProxyOrdersPage() {
  const [requests, setRequests] = useState<ProxyOrder[]>([]);
  const [editing, setEditing] = useState<ProxyOrder | null>(null);
  const [status, setStatus] = useState("QUOTED");
  const [quotedTotalVnd, setQuotedTotalVnd] = useState("");
  const [depositRequiredVnd, setDepositRequiredVnd] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/proxy-orders", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setRequests(data.requests || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const selectReq = (req: ProxyOrder) => {
    setEditing(req);
    setStatus(req.status);
    setQuotedTotalVnd(String(req.quotedTotalVnd || req.estimatedTotalVnd));
    setDepositRequiredVnd(
      String(req.depositRequiredVnd || Math.round((req.estimatedTotalVnd * 0.5) / 10000) * 10000)
    );
    setAdminNote(req.adminNote || "");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const res = await fetch(`/api/admin/proxy-orders/${editing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        quotedTotalVnd: Number(quotedTotalVnd) || null,
        depositRequiredVnd: Number(depositRequiredVnd) || null,
        adminNote,
      }),
    });
    if (res.ok) {
      const d = await res.json();
      setEditing(d.request);
      await load();
    }
    setSaving(false);
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Quản lý Yêu cầu Order hộ Link Nhật</h1>
        <p className="text-xs text-ink-muted">
          Kiểm tra link Mercari / AmiAmi / Yahoo Auctions, chốt báo giá chính thức và cập nhật tiến độ mua tại Nhật.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7 space-y-3">
          {requests.map((req) => {
            const st = PROXY_STATUS_MAP[req.status] || PROXY_STATUS_MAP.SUBMITTED;
            const active = editing?.id === req.id;
            return (
              <div
                key={req.id}
                onClick={() => selectReq(req)}
                className={`gallery-card p-4 cursor-pointer space-y-2 transition ${
                  active ? "border-indigo-600 ring-1 ring-indigo-600" : "hover:border-zinc-400"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-ink">{req.requestCode}</span>
                    <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-bold">
                      {req.sourceSite}
                    </span>
                    <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${st.badgeClass}`}>
                      {st.label}
                    </span>
                  </div>
                  <span className="text-[11px] text-ink-subtle">{formatDateTimeVn(req.createdAt)}</span>
                </div>

                <div className="text-sm font-bold text-ink">{req.itemName}</div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                  <span>
                    {req.customerName} ({req.customerPhone}) · {formatJpy(req.priceJpy)} · {req.estimatedWeightKg}kg
                  </span>
                  <span className="font-mono font-bold text-crimson-600">
                    {req.quotedTotalVnd
                      ? `Báo giá: ${formatVnd(req.quotedTotalVnd)}`
                      : `Ước tính: ${formatVnd(req.estimatedTotalVnd)}`}
                  </span>
                </div>
                {req.customerNote && (
                  <p className="text-[11px] italic text-ink-subtle">Ghi chú khách: “{req.customerNote}”</p>
                )}
              </div>
            );
          })}
        </div>

        <div className="xl:col-span-5">
          {editing ? (
            <form onSubmit={handleSave} className="gallery-card p-5 sticky top-6 space-y-4 text-xs">
              <div className="border-b border-line pb-3 space-y-1">
                <div className="font-mono text-base font-extrabold text-ink">
                  Xử lý {editing.requestCode}
                </div>
                <a
                  href={safeExternalUrl(editing.productUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline break-all"
                >
                  Mở link sản phẩm gốc <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </a>
              </div>

              <div>
                <label className="font-semibold text-ink-muted">Trạng thái xử lý</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="input-field mt-1 text-xs font-semibold"
                >
                  {Object.entries(PROXY_STATUS_MAP).map(([code, meta]) => (
                    <option key={code} value={code}>
                      {meta.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-ink-muted">Giá chốt báo khách (VNĐ)</label>
                  <input
                    type="number"
                    value={quotedTotalVnd}
                    onChange={(e) => setQuotedTotalVnd(e.target.value)}
                    className="input-field mt-1 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-ink-muted">Yêu cầu cọc (VNĐ)</label>
                  <input
                    type="number"
                    value={depositRequiredVnd}
                    onChange={(e) => setDepositRequiredVnd(e.target.value)}
                    className="input-field mt-1 text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-ink-muted">Phản hồi gửi khách hàng</label>
                <textarea
                  rows={3}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="VD: Đã check seller uy tín 4.9★, còn hộp đẹp. Mời bạn chuyển cọc để shop chốt ngay!"
                  className="input-field mt-1 text-xs"
                />
              </div>

              <button type="submit" disabled={saving} className="btn-primary w-full py-2.5 text-xs">
                <Save className="h-4 w-4" />
                {saving ? "Đang cập nhật..." : "Lưu báo giá & trạng thái"}
              </button>
            </form>
          ) : (
            <div className="gallery-card p-8 text-center text-xs text-ink-subtle">
              Chọn một yêu cầu Order hộ bên trái để nhập báo giá chốt và phản hồi cho khách.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
