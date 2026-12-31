import React from "react";
import Link from "next/link";
import { Calendar, Clock, ShieldCheck, Sparkles, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function PreorderPage() {
  const products = await prisma.product.findMany({
    where: { isActive: true, saleType: "PRE_ORDER" },
    orderBy: [{ preorderDeadline: "asc" }, { releaseQuarter: "asc" }],
    include: {
      brand: true,
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      variants: true,
    },
  });

  // Group by releaseQuarter
  const groups = new Map<string, typeof products>();
  for (const p of products) {
    const key = p.releaseQuarter || "Đợt phát hành 2027";
    const list = groups.get(key) || [];
    list.push(p);
    groups.set(key, list);
  }

  const orderedGroups = Array.from(groups.entries()).sort(([a], [b]) =>
    a.localeCompare(b)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      {/* Header Banner */}
      <div className="rounded-3xl border border-line bg-surface p-7 sm:p-10 shadow-gallery">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-800">
              <Sparkles className="h-3.5 w-3.5" />
              ご予約スケジュール · Lịch phát hành chính hãng Nhật Bản
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-ink">
              Lịch Mở Sổ Pre-order & Đặt Cọc Figure
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              Đặt trước các siêu phẩm từ Alter, Good Smile Company, MegaHouse, Aniplex+ với giá tốt nhất ngay từ đợt phát hành đầu tiên. Bảo lưu suất chính hãng, chỉ cần cọc từ{" "}
              <strong className="text-crimson-600">30%</strong> và thanh toán phần còn lại khi hàng cập bến kho Việt Nam.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-alabaster border border-line px-3 py-2 text-xs font-semibold text-ink">
                <Clock className="h-3.5 w-3.5 text-crimson-600" />
                Mã giảm Pre-order: <code className="font-mono text-crimson-600">PREORDER5</code> (-5%)
              </span>
              <Link href="/order-nhat" className="btn-outline py-2 text-xs">
                Không thấy mẫu bạn tìm? Order hộ link Nhật
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 gap-3 text-xs">
            {[
              {
                step: "01",
                title: "Chọn phiên bản & Đặt cọc từ 30%",
                desc: "Chuyển khoản qua mã VietQR tự động, nhận mã đơn NNN-... giữ suất ngay.",
              },
              {
                step: "02",
                title: "Shop chốt đơn trực tiếp tại đại lý Nhật",
                desc: "Cập nhật liên tục từng chặng Nhật → Việt ngay trên trang Tra cứu đơn.",
              },
              {
                step: "03",
                title: "Hàng về kho VN — Kiểm hộp & Tất toán",
                desc: "Chụp ảnh xác nhận tình trạng hộp trước khi thanh toán nốt & giao chống sốc.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="flex items-start gap-3 rounded-2xl border border-line bg-alabaster p-3.5"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-ink font-mono text-xs font-bold text-white">
                  {item.step}
                </span>
                <div>
                  <div className="font-bold text-ink">{item.title}</div>
                  <div className="mt-0.5 text-ink-muted">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Grouped Pre-orders */}
      {orderedGroups.map(([quarter, items]) => (
        <section key={quarter} className="space-y-5">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 border border-amber-200 text-amber-700">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-ink">
                  Dự kiến phát hành {quarter}
                </h2>
                <p className="text-xs text-ink-subtle">
                  {items.length} sản phẩm đang nhận suất Pre-order
                </p>
              </div>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              Cam kết hoàn 100% cọc nếu hãng hủy phát hành
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
