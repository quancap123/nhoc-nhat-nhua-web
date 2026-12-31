"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, address, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đăng ký thất bại");
      } else {
        setUser(data.user);
        router.push("/account");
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
            新規登録 · Tạo tài khoản
          </span>
          <h1 className="text-2xl font-extrabold text-ink">Tham gia Nhóc Nhặt Nhựa</h1>
          <p className="text-xs text-ink-muted">
            Lưu sổ địa chỉ, theo dõi tiến độ hàng về từ Nhật và nhận mã ưu đãi thành viên.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-ink-muted">Họ tên *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nguyễn Minh Khôi"
              className="input-field mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-ink-muted">Email *</label>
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
            <label className="text-xs font-semibold text-ink-muted">Số điện thoại</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0912345678"
              className="input-field mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-ink-muted">Địa chỉ nhận hàng mặc định</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Số nhà, quận/huyện, tỉnh/thành phố"
              className="input-field mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-ink-muted">Mật khẩu (tối thiểu 6 ký tự) *</label>
            <input
              type="password"
              required
              minLength={6}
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
            <UserPlus className="h-4 w-4" />
            {loading ? "Đang tạo tài khoản..." : "Đăng ký tài khoản"}
          </button>
        </form>

        <p className="text-center text-xs text-ink-muted">
          Đã có tài khoản?{" "}
          <Link href="/login" className="font-bold text-crimson-600 hover:underline">
            Đăng nhập ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
