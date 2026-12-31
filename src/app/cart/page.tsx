"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatVnd } from "@/lib/format";

export default function CartPage() {
  const {
    items,
    removeItem,
    updateQty,
    togglePaymentOption,
    subtotalVnd,
    immediateDueVnd,
    remainingLaterVnd,
  } = useCart();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="font-mono text-xs uppercase tracking-widest text-crimson-600 font-semibold">
          ショッピングカート
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-ink">Giỏ hàng của bạn</h1>
      </div>

      {items.length === 0 ? (
        <div className="gallery-card p-12 text-center max-w-lg mx-auto">
          <ShoppingBag className="mx-auto h-12 w-12 text-ink-subtle mb-3" />
          <h2 className="text-lg font-bold text-ink">Giỏ hàng chưa có sản phẩm nào</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Hãy chọn cho mình một bé Figure sẵn kho hoặc giữ suất Pre-order siêu phẩm sắp ra mắt nhé!
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/products" className="btn-primary">
              Xem danh mục sản phẩm
            </Link>
            <Link href="/preorder" className="btn-outline">
              Xem lịch Pre-order
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const duePerUnit =
                item.saleType === "PRE_ORDER" && item.paymentOption === "DEPOSIT"
                  ? item.unitDepositVnd
                  : item.unitPriceVnd;

              return (
                <div
                  key={item.key}
                  className="gallery-card p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-line bg-[#F5F4F0]"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2">
                      {item.saleType === "PRE_ORDER" ? (
                        <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          PRE-ORDER · {item.releaseDate || "2027"}
                        </span>
                      ) : (
                        <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          SẴN KHO VN
                        </span>
                      )}
                      {item.brandName && (
                        <span className="text-xs text-ink-subtle">{item.brandName}</span>
                      )}
                    </div>

                    <Link
                      href={`/products/${item.slug}`}
                      className="block text-base font-bold text-ink hover:text-crimson-600"
                    >
                      {item.name}
                    </Link>

                    {item.variantName && (
                      <div className="text-xs text-ink-subtle">Phiên bản: {item.variantName}</div>
                    )}

                    {item.saleType === "PRE_ORDER" && (
                      <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
                        <span className="text-ink-subtle font-medium">Hình thức:</span>
                        <div className="inline-flex rounded-lg border border-line bg-alabaster p-0.5">
                          <button
                            type="button"
                            onClick={() => togglePaymentOption(item.key, "DEPOSIT")}
                            className={`rounded-md px-2.5 py-1 font-semibold transition ${
                              item.paymentOption === "DEPOSIT"
                                ? "bg-crimson-600 text-white"
                                : "text-ink-muted hover:text-ink"
                            }`}
                          >
                            Đặt cọc ({formatVnd(item.unitDepositVnd)}/cái)
                          </button>
                          <button
                            type="button"
                            onClick={() => togglePaymentOption(item.key, "FULL")}
                            className={`rounded-md px-2.5 py-1 font-semibold transition ${
                              item.paymentOption === "FULL"
                                ? "bg-ink text-white"
                                : "text-ink-muted hover:text-ink"
                            }`}
                          >
                            Trả đủ 100%
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3">
                    <div className="text-right">
                      <div className="font-mono text-base font-extrabold text-ink">
                        {formatVnd(duePerUnit * item.quantity)}
                      </div>
                      {item.saleType === "PRE_ORDER" && item.paymentOption === "DEPOSIT" && (
                        <div className="text-[11px] text-ink-subtle">
                          Giá trị hàng: {formatVnd(item.unitPriceVnd * item.quantity)}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="inline-flex items-center rounded-xl border border-line bg-alabaster">
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, item.quantity - 1)}
                          className="p-2 text-ink-muted hover:text-ink"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, item.quantity + 1)}
                          className="p-2 text-ink-muted hover:text-ink"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        className="rounded-xl border border-line p-2 text-ink-subtle hover:border-crimson-300 hover:text-crimson-600"
                        title="Xóa sản phẩm"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-4">
            <div className="gallery-card p-6 sticky top-24 space-y-4">
              <h2 className="text-base font-bold text-ink border-b border-line pb-3">
                Tóm tắt đơn hàng
              </h2>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-ink-muted">
                  <span>Tổng giá trị hàng hóa</span>
                  <span className="font-mono font-semibold text-ink">
                    {formatVnd(subtotalVnd)}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t border-line">
                  <span className="font-bold text-ink">Thanh toán hôm nay</span>
                  <span className="font-mono text-2xl font-extrabold text-crimson-600">
                    {formatVnd(immediateDueVnd)}
                  </span>
                </div>
                {remainingLaterVnd > 0 && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 flex justify-between">
                    <span>Còn lại khi hàng về kho VN</span>
                    <span className="font-mono font-bold">{formatVnd(remainingLaterVnd)}</span>
                  </div>
                )}
              </div>

              <p className="text-xs text-ink-subtle">
                Bạn có thể nhập mã giảm giá (<code className="font-mono text-crimson-600">NHOCNEW</code>,{" "}
                <code className="font-mono text-crimson-600">PREORDER5</code>,{" "}
                <code className="font-mono text-crimson-600">COLLECTOR200</code>) và nhận mã VietQR ở bước thanh toán tiếp theo.
              </p>

              <Link href="/checkout" className="btn-primary w-full py-3.5">
                Tiến hành Thanh toán
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
