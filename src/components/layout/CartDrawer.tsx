"use client";

import React from "react";
import Link from "next/link";
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatVnd } from "@/lib/format";

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    removeItem,
    updateQty,
    togglePaymentOption,
    subtotalVnd,
    immediateDueVnd,
    remainingLaterVnd,
  } = useCart();

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-ink/40 backdrop-blur-sm transition-opacity"
        onClick={closeDrawer}
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-crimson-600" />
            <h2 className="text-base font-bold text-ink">Giỏ hàng của bạn</h2>
            <span className="rounded-full bg-alabaster px-2 py-0.5 font-mono text-xs font-semibold text-ink-muted border border-line">
              {items.reduce((s, i) => s + i.quantity, 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-zinc-100 hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-alabaster border border-line mb-4">
                <ShoppingBag className="h-7 w-7 text-ink-subtle" />
              </div>
              <p className="text-sm font-semibold text-ink">Giỏ hàng đang trống</p>
              <p className="mt-1 text-xs text-ink-subtle max-w-xs">
                Khám phá bộ sưu tập Scale Figure, Nendoroid, Gunpla sẵn kho và các đợt Pre-order mới nhất từ Nhật Bản.
              </p>
              <Link
                href="/products"
                onClick={closeDrawer}
                className="btn-primary mt-5"
              >
                Khám phá ngay
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const duePerUnit =
                item.saleType === "PRE_ORDER" && item.paymentOption === "DEPOSIT"
                  ? item.unitDepositVnd
                  : item.unitPriceVnd;

              return (
                <div
                  key={item.key}
                  className="rounded-2xl border border-line bg-alabaster/60 p-3.5 flex gap-3.5"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeDrawer}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-line bg-surface"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeDrawer}
                        className="text-sm font-semibold text-ink hover:text-crimson-600 line-clamp-2 leading-snug"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        className="text-ink-subtle hover:text-crimson-600 p-0.5 shrink-0"
                        title="Xóa"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {item.variantName && (
                      <p className="mt-0.5 text-xs text-ink-subtle truncate">
                        Phiên bản: {item.variantName}
                      </p>
                    )}

                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {item.saleType === "PRE_ORDER" ? (
                        <span className="inline-flex items-center rounded-md bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                          PRE-ORDER · {item.releaseDate || "Dự kiến"}
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-md bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                          SẴN KHO VN
                        </span>
                      )}
                    </div>

                    {item.saleType === "PRE_ORDER" && (
                      <div className="mt-2 inline-flex rounded-lg border border-line bg-surface p-0.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => togglePaymentOption(item.key, "DEPOSIT")}
                          className={`rounded-md px-2 py-1 font-medium transition ${
                            item.paymentOption === "DEPOSIT"
                              ? "bg-ink text-white"
                              : "text-ink-muted hover:text-ink"
                          }`}
                        >
                          Đặt cọc ({formatVnd(item.unitDepositVnd)})
                        </button>
                        <button
                          type="button"
                          onClick={() => togglePaymentOption(item.key, "FULL")}
                          className={`rounded-md px-2 py-1 font-medium transition ${
                            item.paymentOption === "FULL"
                              ? "bg-ink text-white"
                              : "text-ink-muted hover:text-ink"
                          }`}
                        >
                          Trả đủ
                        </button>
                      </div>
                    )}

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-line bg-surface">
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, item.quantity - 1)}
                          className="p-1.5 text-ink-muted hover:text-ink"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, item.quantity + 1)}
                          className="p-1.5 text-ink-muted hover:text-ink"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-sm font-bold text-ink">
                          {formatVnd(duePerUnit * item.quantity)}
                        </div>
                        {item.saleType === "PRE_ORDER" && item.paymentOption === "DEPOSIT" && (
                          <div className="text-[10px] text-ink-subtle">
                            Tổng giá: {formatVnd(item.unitPriceVnd * item.quantity)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-line bg-surface p-5 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-ink-muted">
                <span>Tổng giá trị đơn hàng</span>
                <span className="font-mono font-medium text-ink">
                  {formatVnd(subtotalVnd)}
                </span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="font-semibold text-ink">Cần thanh toán hôm nay</span>
                <span className="font-mono text-lg font-bold text-crimson-600">
                  {formatVnd(immediateDueVnd)}
                </span>
              </div>
              {remainingLaterVnd > 0 && (
                <div className="flex justify-between text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                  <span>Phần còn lại thanh toán khi hàng về kho VN</span>
                  <span className="font-mono font-semibold">
                    {formatVnd(remainingLaterVnd)}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link href="/cart" onClick={closeDrawer} className="btn-outline w-full">
                Xem giỏ hàng
              </Link>
              <Link href="/checkout" onClick={closeDrawer} className="btn-primary w-full">
                Thanh toán
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
