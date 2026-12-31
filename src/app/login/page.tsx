"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, ShieldCheck, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đăng nhập thất bại");
      } else {
        setUser(data.user);
        router.push(data.user.role === "ADMIN" ? "/admin" : "/account");
        router.refresh();
      }
    } catch {
      setError("Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="gallery-card p-7 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-crimson-600">
            ログイン · Thành viên
          </span>
          <h1 className="text-2xl font-extrabold text-ink">Đăng nhập Nhóc Nhặt Nhựa</h1>
          <p className="text-xs text-ink-muted">
            Quản lý đơn hàng, theo dõi công nợ cọc Pre-order & danh sách yêu thích.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-ink-muted">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-ink-muted">Mật khẩu</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-field mt-1"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-crimson-200 bg-crimson-50 px-3.5 py-2.5 text-xs font-semibold text-crimson-700">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            <LogIn className="h-4 w-4" />
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>

        {/* Quick Demo Login Helpers (only shown when explicitly enabled via env var) */}
        {process.env.NEXT_PUBLIC_SHOW_DEMO_CREDS === "true" && (
          <div className="border-t border-line pt-4 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle text-center">
              Điền nhanh tài khoản trải nghiệm
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail("khach@nhocnhatnhua.vn");
                  setPassword("Khach@123");
                }}
                className="btn-outline py-2 text-xs"
              >
                <User className="h-3.5 w-3.5" />
                Khách hàng
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail("admin@nhocnhatnhua.vn");
                  setPassword("Admin@123");
                }}
                className="btn-outline py-2 text-xs border-crimson-200 text-crimson-700 hover:bg-crimson-50"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Quản trị Admin
              </button>
            </div>
          </div>
        )}

        <p className="text-center text-xs text-ink-muted">
          Chưa có tài khoản?{" "}
          <Link href="/register" className="font-bold text-crimson-600 hover:underline">
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
