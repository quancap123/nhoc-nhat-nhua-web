import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  derivePaymentStatus,
  isValidOrderStatusTransition,
  ORDER_STATUS_MAP,
} from "@/lib/constants";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị" }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Không tìm thấy đơn hàng" }, { status: 404 });
    }

    const isPaymentAction =
      body.action === "CONFIRM_DEPOSIT" ||
      body.action === "CONFIRM_FULL_PAYMENT" ||
      typeof body.paidAmountVnd === "number";

    if (isPaymentAction && existing.status === "CANCELLED") {
      return NextResponse.json(
        { error: "Không thể ghi nhận thanh toán cho đơn hàng đã hủy." },
        { status: 400 }
      );
    }

    // 1. Update payment fields independently of shipping status
    let paidAmountVnd = existing.paidAmountVnd;
    if (typeof body.paidAmountVnd === "number" && body.paidAmountVnd >= 0) {
      paidAmountVnd = Math.min(existing.totalVnd, Math.round(body.paidAmountVnd));
    } else if (body.action === "CONFIRM_DEPOSIT") {
      paidAmountVnd = Math.max(existing.paidAmountVnd, existing.depositDueVnd);
    } else if (body.action === "CONFIRM_FULL_PAYMENT") {
      paidAmountVnd = existing.totalVnd;
    }

    const remainingVnd = Math.max(0, existing.totalVnd - paidAmountVnd);
    const paymentStatus = derivePaymentStatus(paidAmountVnd, existing.totalVnd);

    // 2. Determine next shipping/fulfillment status
    let nextStatus: string = existing.status;
    if (typeof body.status === "string" && body.status.length > 0) {
      nextStatus = body.status;
    } else if (isPaymentAction) {
      // Only auto-advance fulfillment status when it naturally follows payment
      if (existing.status === "PENDING_PAYMENT") {
        nextStatus = paymentStatus === "PAID" ? "FULLY_PAID" : "DEPOSIT_PAID";
      } else if (
        existing.status === "ARRIVED_VN_WAREHOUSE" &&
        paymentStatus === "PAID"
      ) {
        nextStatus = "READY_TO_SHIP";
      }
      // Otherwise keep current shipping status (e.g. ORDERED_IN_JAPAN, CONFIRMED_COD, SHIPPING_DOMESTIC, COMPLETED)
    }

    if (!ORDER_STATUS_MAP[nextStatus]) {
      return NextResponse.json(
        { error: `Trạng thái không hợp lệ: "${nextStatus}"` },
        { status: 400 }
      );
    }

    if (!isValidOrderStatusTransition(existing.status, nextStatus)) {
      const fromLabel = ORDER_STATUS_MAP[existing.status]?.shortLabel || existing.status;
      const toLabel = ORDER_STATUS_MAP[nextStatus]?.shortLabel || nextStatus;
      return NextResponse.json(
        {
          error: `Không thể chuyển trực tiếp từ "${fromLabel}" sang "${toLabel}". Vui lòng cập nhật đúng quy trình đơn hàng.`,
        },
        { status: 400 }
      );
    }

    const trackingNumber =
      body.trackingNumber !== undefined ? body.trackingNumber : existing.trackingNumber;
    const carrier = body.carrier !== undefined ? body.carrier : existing.carrier;

    const statusMeta = ORDER_STATUS_MAP[nextStatus];
    const logTitle =
      body.logTitle ||
      (body.action === "CONFIRM_DEPOSIT"
        ? `Admin xác nhận đã nhận cọc ${paidAmountVnd.toLocaleString("vi-VN")}đ`
        : body.action === "CONFIRM_FULL_PAYMENT"
          ? `Admin xác nhận đã thanh toán đủ ${paidAmountVnd.toLocaleString("vi-VN")}đ`
          : statusMeta?.label || `Cập nhật trạng thái: ${nextStatus}`);

    const isTransitioningToCancelled =
      existing.status !== "CANCELLED" && nextStatus === "CANCELLED";

    const order = await prisma.$transaction(async (tx) => {
      if (isTransitioningToCancelled) {
        // Restore product stock, variant stock, pre-order slots, and voucher usage using pure Prisma
        for (const item of existing.items) {
          if (item.productId) {
            if (item.saleType === "IN_STOCK") {
              await tx.product.updateMany({
                where: { id: item.productId },
                data: { stock: { increment: item.quantity } },
              });
            } else {
              const p = await tx.product.findUnique({
                where: { id: item.productId },
                select: { preorderBooked: true },
              });
              if (p) {
                await tx.product.update({
                  where: { id: item.productId },
                  data: {
                    preorderBooked: Math.max(0, p.preorderBooked - item.quantity),
                  },
                });
              }
            }
          }
          if (item.variantId) {
            await tx.productVariant.updateMany({
              where: { id: item.variantId },
              data: { stock: { increment: item.quantity } },
            });
          }
        }

        if (existing.voucherCode) {
          const v = await tx.voucher.findUnique({
            where: { code: existing.voucherCode },
            select: { usedCount: true },
          });
          if (v) {
            await tx.voucher.update({
              where: { code: existing.voucherCode },
              data: { usedCount: Math.max(0, v.usedCount - 1) },
            });
          }
        }
      }

      return tx.order.update({
        where: { id },
        data: {
          status: nextStatus,
          paymentStatus,
          paidAmountVnd,
          remainingVnd,
          trackingNumber,
          carrier,
          statusLogs: {
            create: {
              status: nextStatus,
              title: logTitle,
              note:
                body.logNote ||
                (isTransitioningToCancelled
                  ? "Đã tự động hoàn lại tồn kho / suất Pre-order và lượt mã giảm giá."
                  : null),
            },
          },
        },
        include: {
          items: true,
          statusLogs: { orderBy: { createdAt: "asc" } },
        },
      });
    });

    return NextResponse.json({ order });
  } catch (err) {
    console.error("PATCH /api/admin/orders/[id] error:", err);
    return NextResponse.json({ error: "Không thể cập nhật đơn hàng" }, { status: 400 });
  }
}
