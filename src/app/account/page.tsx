"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Package,
  Globe,
  Heart,
  User,
  LogOut,
  ShieldCheck,
  ExternalLink,
  Save,
  QrCode,
  KeyRound,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ORDER_STATUS_MAP, PAYMENT_STATUS_MAP, PROXY_STATUS_MAP } from "@/lib/constants";
import { formatDateTimeVn, formatJpy, formatVnd, safeExternalUrl } from "@/lib/format";
import { buildVietQrUrl } from "@/lib/vietqr";

interface OrderRecord {
  id: string;
  orderCode: string;
  orderKind: string;
  totalVnd: number;
  paidAmountVnd: number;
  remainingVnd: number;
  paymentStatus?: string;
  status: string;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    quantity: number;
    variantName?: string | null;
    productImage?: string | null;
  }[];
}

interface ProxyRecord {
  id: string;
  requestCode: string;
  sourceSite: string;
  productUrl: string;
  itemName: string;
  priceJpy: number;
  estimatedTotalVnd: number;
  quotedTotalVnd?: number | null;
  depositRequiredVnd?: number | null;
  status: string;
  adminNote?: string | null;
  createdAt: string;
}

interface WishRecord {
  id: string;
  product: {
    id: string;
    slug: string;
    name: string;
    priceVnd: number;
    saleType: string;
    images: { url: string }[];
    brand: { name: string };
  };
}

interface BankConfig {
  bankBin: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountName: string;
}

export default function AccountPage() {
  const router = useRouter();
  const { user, loading, logout, setUser } = useAuth();
  const [tab, setTab] = useState<"orders" | "proxy" | "wishlist" | "profile">("orders");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [proxyRequests, setProxyRequests] = useState<ProxyRecord[]>([]);
  const [wishlist, setWishlist] = useState<WishRecord[]>([]);
  const [bankConfig, setBankConfig] = useState<BankConfig>({
    bankBin: "970422",
    bankName: "MB Bank",
    bankAccountNumber: "0988686868",
    bankAccountName: "NHOC NHAT NHUA COLLECTIBLES",
  });
  const [openQrProxyId, setOpenQrProxyId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setPhone(user.phone || "");
    setAddress(user.address || "");

    Promise.all([
      fetch("/api/orders").then((r) => (r.ok ? r.json() : { orders: [] })),
      fetch("/api/proxy-orders").then((r) => (r.ok ? r.json() : { requests: [] })),
      fetch("/api/wishlist").then((r) => (r.ok ? r.json() : { items: [] })),
      fetch("/api/settings/public").then((r) => (r.ok ? r.json() : null)),
    ]).then(([oData, pData, wData, sData]) => {
      setOrders(oData.orders || []);
      setProxyRequests(pData.requests || []);
      setWishlist(wData.items || []);
      if (sData?.setting) setBankConfig(sData.setting);
    });
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, address }),
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
      setProfileMsg("Đã cập nhật thông tin tài khoản!");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPwMsg({ ok: false, text: data.error || "Không thể đổi mật khẩu" });
    } else {
      setCurrentPassword("");
      setNewPassword("");
      setPwMsg({ ok: true, text: "Đổi mật khẩu thành công!" });
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  if (loading || !user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-ink-muted">
        Đang tải thông tin tài khoản...
      </div>
    );
  }

  const totalRemainingDebt = orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((s, o) => s + o.remainingVnd, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="gallery-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink text-white font-bold text-xl">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-ink">{user.name}</h1>
              {user.role === "ADMIN" && (
                <span className="rounded-md bg-crimson-50 border border-crimson-200 px-2 py-0.5 text-[10px] font-bold text-crimson-700">
                  ADMIN
                </span>
              )}
            </div>
            <p className="text-xs text-ink-muted">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2 text-right">
            <div className="text-[10px] font-semibold uppercase text-amber-800">
              Công nợ chờ hàng về
            </div>
            <div className="font-mono text-sm font-extrabold text-crimson-600">
              {formatVnd(totalRemainingDebt)}
            </div>
          </div>

          {user.role === "ADMIN" && (
            <Link href="/admin" className="btn-primary py-2.5 text-xs">
              <ShieldCheck className="h-4 w-4" />
              Vào trang Admin
            </Link>
          )}

          <button type="button" onClick={handleLogout} className="btn-outline py-2.5 text-xs">
            <LogOut className="h-4 w-4" />
            Đăng xuất
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-line pb-3">
        {[
          { id: "orders", label: `Đơn hàng (${orders.length})`, icon: Package },
          { id: "proxy", label: `Order Link Nhật (${proxyRequests.length})`, icon: Globe },
          { id: "wishlist", label: `Yêu thích (${wishlist.length})`, icon: Heart },
          { id: "profile", label: "Hồ sơ & Bảo mật", icon: User },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                tab === t.id
                  ? "bg-ink text-white"
                  : "bg-surface border border-line text-ink-muted hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="gallery-card p-10 text-center text-sm text-ink-muted">
              Bạn chưa có đơn hàng nào.{" "}
              <Link href="/products" className="font-bold text-crimson-600 hover:underline">
                Khám phá ngay
              </Link>
            </div>
          ) : (
            orders.map((o) => {
              const st = ORDER_STATUS_MAP[o.status] || ORDER_STATUS_MAP.PENDING_PAYMENT;
              const pst = PAYMENT_STATUS_MAP[o.paymentStatus || "UNPAID"] || PAYMENT_STATUS_MAP.UNPAID;
              return (
                <div key={o.id} className="gallery-card p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-ink">{o.orderCode}</span>
                      <span className={`rounded-lg border px-2 py-0.5 text-xs font-bold ${st.badgeClass}`}>
                        {st.shortLabel}
                      </span>
                      <span className={`rounded-lg border px-2 py-0.5 text-[11px] font-bold ${pst.badgeClass}`}>
                        {pst.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-ink-subtle">{formatDateTimeVn(o.createdAt)}</span>
                      <Link
                        href={`/tracking?code=${encodeURIComponent(o.orderCode)}`}
                        className="font-bold text-crimson-600 hover:underline"
                      >
                        Xem hành trình →
                      </Link>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-8 space-y-2">
                      {o.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3 text-xs">
                          {item.productImage && (
                            <img
                              src={item.productImage}
                              alt=""
                              className="h-12 w-12 rounded-lg object-cover border border-line"
                            />
                          )}
                          <div>
                            <div className="font-bold text-ink">{item.productName}</div>
                            <div className="text-ink-subtle">
                              SL: {item.quantity} {item.variantName ? `· ${item.variantName}` : ""}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="md:col-span-4 rounded-xl bg-alabaster border border-line p-3 text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-ink-subtle">Tổng đơn:</span>
                        <span className="font-mono font-bold">{formatVnd(o.totalVnd)}</span>
                      </div>
                      <div className="flex justify-between text-emerald-700">
                        <span>Đã thanh toán/cọc:</span>
                        <span className="font-mono font-bold">{formatVnd(o.paidAmountVnd)}</span>
                      </div>
                      <div className="flex justify-between text-crimson-600 font-bold">
                        <span>Còn lại:</span>
                        <span className="font-mono">{formatVnd(o.remainingVnd)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === "proxy" && (
        <div className="space-y-4">
          {proxyRequests.length === 0 ? (
            <div className="gallery-card p-10 text-center text-sm text-ink-muted">
              Bạn chưa gửi yêu cầu Order link Nhật nào.{" "}
              <Link href="/order-nhat" className="font-bold text-crimson-600 hover:underline">
                Tính giá & gửi link ngay
              </Link>
            </div>
          ) : (
            proxyRequests.map((req) => {
              const st = PROXY_STATUS_MAP[req.status] || PROXY_STATUS_MAP.SUBMITTED;
              const depositAmt = req.depositRequiredVnd || Math.round((req.estimatedTotalVnd * 0.5) / 10000) * 10000;
              const showQr = openQrProxyId === req.id;
              return (
                <div key={req.id} className="gallery-card p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-ink">{req.requestCode}</span>
                      <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-bold text-ink">
                        {req.sourceSite}
                      </span>
                      <span className={`rounded-lg border px-2 py-0.5 text-xs font-bold ${st.badgeClass}`}>
                        {st.label}
                      </span>
                    </div>
                    <span className="text-xs text-ink-subtle">{formatDateTimeVn(req.createdAt)}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="font-bold text-sm text-ink">{req.itemName}</div>
                      <a
                        href={safeExternalUrl(req.productUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline"
                      >
                        Mở link gốc Nhật ({formatJpy(req.priceJpy)})
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <div className="text-right text-xs space-y-1">
                      <div>
                        Dự kiến: <strong className="font-mono">{formatVnd(req.estimatedTotalVnd)}</strong>
                      </div>
                      {req.quotedTotalVnd && (
                        <div className="text-crimson-600 font-bold">
                          Shop chốt báo giá:{" "}
                          <span className="font-mono text-sm">{formatVnd(req.quotedTotalVnd)}</span>
                        </div>
                      )}
                      {req.status === "QUOTED" && (
                        <button
                          type="button"
                          onClick={() => setOpenQrProxyId(showQr ? null : req.id)}
                          className="btn-primary py-1.5 px-3 text-xs mt-1"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          {showQr ? "Ẩn mã VietQR" : `Chuyển cọc VietQR (${formatVnd(depositAmt)})`}
                        </button>
                      )}
                    </div>
                  </div>
                  {req.adminNote && (
                    <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-3.5 py-2.5 text-xs text-indigo-900">
                      <strong>Phản hồi từ Nhóc Nhặt Nhựa:</strong> {req.adminNote}
                    </div>
                  )}
                  {showQr && req.status === "QUOTED" && (
                    <div className="rounded-2xl border border-line bg-alabaster p-4 flex flex-col sm:flex-row items-center gap-5">
                      <img
                        src={buildVietQrUrl({
                          bankBin: bankConfig.bankBin,
                          accountNumber: bankConfig.bankAccountNumber,
                          accountName: bankConfig.bankAccountName,
                          amount: depositAmt,
                          addInfo: req.requestCode,
                        })}
                        alt="VietQR đặt cọc Order hộ"
                        className="w-44 h-auto rounded-xl border border-line bg-white p-1.5"
                      />
                      <div className="text-xs space-y-1.5">
                        <div className="font-bold text-sm text-ink">
                          Quét mã VietQR đặt cọc chốt mua tại Nhật
                        </div>
                        <div>
                          Ngân hàng: <strong>{bankConfig.bankName}</strong> · STK:{" "}
                          <strong className="font-mono">{bankConfig.bankAccountNumber}</strong>
                        </div>
                        <div>
                          Chủ TK: <strong className="font-mono">{bankConfig.bankAccountName}</strong>
                        </div>
                        <div>
                          Số tiền cọc:{" "}
                          <strong className="font-mono text-crimson-600 text-sm">
                            {formatVnd(depositAmt)}
                          </strong>
                        </div>
                        <div>
                          Nội dung CK:{" "}
                          <code className="rounded bg-ink px-2 py-0.5 font-mono font-bold text-white">
                            {req.requestCode}
                          </code>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === "wishlist" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {wishlist.length === 0 ? (
            <div className="col-span-full gallery-card p-10 text-center text-sm text-ink-muted">
              Danh sách yêu thích đang trống.
            </div>
          ) : (
            wishlist.map((w) => (
              <Link
                key={w.id}
                href={`/products/${w.product.slug}`}
                className="gallery-card gallery-card-hover overflow-hidden p-3.5 flex flex-col"
              >
                <img
                  src={w.product.images[0]?.url || "/images/products/scale-samurai.jpg"}
                  alt={w.product.name}
                  className="aspect-square w-full rounded-xl object-cover bg-[#F5F4F0]"
                />
                <div className="mt-3 text-xs text-ink-subtle">{w.product.brand.name}</div>
                <div className="mt-0.5 text-sm font-bold text-ink line-clamp-2">
                  {w.product.name}
                </div>
                <div className="mt-2 font-mono font-bold text-crimson-600">
                  {formatVnd(w.product.priceVnd)}
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      {tab === "profile" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <form onSubmit={handleSaveProfile} className="gallery-card p-6 space-y-4">
            <h2 className="text-base font-bold text-ink">Thông tin giao hàng mặc định</h2>
            <div>
              <label className="text-xs font-semibold text-ink-muted">Họ tên</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-ink-muted">Số điện thoại</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-ink-muted">Địa chỉ nhận hàng</label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="input-field mt-1"
              />
            </div>
            {profileMsg && (
              <p className="text-xs font-semibold text-emerald-700">{profileMsg}</p>
            )}
            <button type="submit" className="btn-primary">
              <Save className="h-4 w-4" />
              Lưu thay đổi
            </button>
          </form>

          <form onSubmit={handleChangePassword} className="gallery-card p-6 space-y-4">
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-crimson-600" />
              Đổi mật khẩu tài khoản
            </h2>
            <div>
              <label className="text-xs font-semibold text-ink-muted">Mật khẩu hiện tại *</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="input-field mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-ink-muted">Mật khẩu mới (tối thiểu 6 ký tự) *</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="input-field mt-1"
              />
            </div>
            {pwMsg && (
              <p
                className={`text-xs font-semibold ${
                  pwMsg.ok ? "text-emerald-700" : "text-crimson-600"
                }`}
              >
                {pwMsg.text}
              </p>
            )}
            <button type="submit" className="btn-ink">
              Cập nhật mật khẩu
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
