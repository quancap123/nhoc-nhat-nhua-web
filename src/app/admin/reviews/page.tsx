"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, MessageSquare, Trash2, Star, CheckCircle2 } from "lucide-react";
import { formatDateTimeVn } from "@/lib/format";

interface AdminReview {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  isVerified: boolean;
  isHidden: boolean;
  createdAt: string;
  product: { name: string; slug: string };
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/admin/reviews", { cache: "no-store" });
      if (!res.ok) {
        setError("Không thể tải danh sách đánh giá");
        return;
      }
      const data = await res.json();
      setReviews(data.reviews || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleHidden = async (r: AdminReview) => {
    const res = await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: r.id, isHidden: !r.isHidden }),
    });
    if (res.ok) await load();
  };

  const handleDelete = async (r: AdminReview) => {
    if (!confirm(`Xoá vĩnh viễn đánh giá của "${r.authorName}"?`)) return;
    const res = await fetch(`/api/admin/reviews?id=${encodeURIComponent(r.id)}`, {
      method: "DELETE",
    });
    if (res.ok) await load();
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Kiểm duyệt Đánh giá</h1>
        <p className="text-xs text-ink-muted">
          Ẩn đánh giá spam/không phù hợp hoặc xoá đánh giá vi phạm khỏi trang chi tiết sản phẩm.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-crimson-200 bg-crimson-50 px-4 py-3 text-xs font-semibold text-crimson-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-sm text-ink-muted">Đang tải đánh giá...</div>
      ) : reviews.length === 0 ? (
        <div className="gallery-card p-10 text-center text-sm text-ink-muted">
          <MessageSquare className="mx-auto h-8 w-8 text-ink-subtle mb-2" />
          Chưa có đánh giá nào.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div
              key={r.id}
              className={`gallery-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                r.isHidden ? "opacity-60 bg-zinc-50" : ""
              }`}
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-ink">{r.authorName}</span>
                  {r.isVerified && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      Đã mua tại shop
                    </span>
                  )}
                  <span className="inline-flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                    ))}
                  </span>
                  {r.isHidden && (
                    <span className="rounded-md bg-zinc-200 px-1.5 py-0.5 text-[10px] font-bold text-zinc-700">
                      Đã ẩn
                    </span>
                  )}
                  <span className="text-ink-subtle">{formatDateTimeVn(r.createdAt)}</span>
                </div>
                <p className="text-sm text-ink leading-relaxed">{r.comment}</p>
                <Link
                  href={`/products/${r.product.slug}`}
                  className="inline-block text-xs font-medium text-indigo-600 hover:underline"
                >
                  Sản phẩm: {r.product.name}
                </Link>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleHidden(r)}
                  className="btn-outline py-1.5 px-3 text-xs"
                >
                  {r.isHidden ? (
                    <>
                      <Eye className="h-3.5 w-3.5 text-emerald-600" /> Hiện lại
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Ẩn
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(r)}
                  className="rounded-xl border border-line p-2 text-ink-subtle hover:border-crimson-300 hover:text-crimson-600"
                  title="Xoá đánh giá"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
