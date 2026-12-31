import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { calculateDepositVnd, generateOrderCode } from "@/lib/pricing";

const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Vui lòng nhập họ tên người nhận"),
  customerPhone: z.string().trim().min(8, "Số điện thoại không hợp lệ"),
  customerEmail: z.string().trim().email("Email không hợp lệ").optional().or(z.literal("")),
  shippingAddress: z.string().trim().min(6, "Vui lòng nhập địa chỉ giao hàng đầy đủ"),
  note: z.string().trim().optional(),
  paymentMethod: z.enum(["VIETQR_DEPOSIT", "VIETQR_FULL", "COD"]),
  voucherCode: z.string().trim().optional(),
  items: z
    .array(
      z.object({
        productId: z.string(),
        variantId: z.string().optional().nullable(),
        quantity: z.number().int().min(1).max(20),
        paymentOption: z.enum(["DEPOSIT", "FULL"]).default("FULL"),
      })
    )
    .min(1, "Giỏ hàng đang trống"),
});

class OrderConflictError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 409) {
    super(message);
    this.statusCode = statusCode;
  }
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Vui lòng đăng nhập" }, { status: 401 });
  }
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      items: true,
      statusLogs: { orderBy: { createdAt: "asc" } },
    },
  });
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Thông tin đặt hàng chưa đầy đủ" },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    const setting = await prisma.shopSetting.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    });

    const productIds = [...new Set(parsed.data.items.map((i) => i.productId))];
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        variants: true,
      },
    });
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    let subtotalVnd = 0;
    let preorderSubtotalVnd = 0;
    let inStockSubtotalVnd = 0;
    let totalDepositImmediate = 0;
    let hasPreOrder = false;
    let hasInStock = false;
    const now = new Date();

    const preparedItems: Array<{
      productId: string;
      variantId: string | null;
      productName: string;
      productSlug: string;
      productImage: string | null;
      variantName: string | null;
      saleType: string;
      paymentOption: string;
      releaseDate: string | null;
      quantity: number;
      unitPriceVnd: number;
      depositVnd: number;
      lineTotalVnd: number;
      hasPreorderSlotLimit: boolean;
    }> = [];

    for (const reqItem of parsed.data.items) {
      const product = productMap.get(reqItem.productId);
      if (!product) {
        return NextResponse.json(
          { error: "Có sản phẩm không còn tồn tại hoặc đã ngừng bán" },
          { status: 400 }
        );
      }

      const variant = reqItem.variantId
        ? product.variants.find((v) => v.id === reqItem.variantId)
        : product.variants.find((v) => v.isDefault) || product.variants[0];

      if (reqItem.variantId && !variant) {
        return NextResponse.json(
          { error: `Phiên bản sản phẩm "${product.name}" không còn tồn tại` },
          { status: 400 }
        );
      }

      const priceDelta = variant?.priceDeltaVnd ?? 0;
      const unitPriceVnd = Math.max(0, product.priceVnd + priceDelta);

      if (product.saleType === "IN_STOCK") {
        hasInStock = true;
      } else {
        hasPreOrder = true;
        if (product.preorderDeadline && product.preorderDeadline < now) {
          return NextResponse.json(
            { error: `Sản phẩm Pre-order "${product.name}" đã quá hạn chốt sổ` },
            { status: 400 }
          );
        }
      }

      const paymentOption =
        product.saleType === "PRE_ORDER" && reqItem.paymentOption === "DEPOSIT"
          ? "DEPOSIT"
          : "FULL";

      const unitDepositVnd =
        paymentOption === "DEPOSIT"
          ? calculateDepositVnd(
              product.priceVnd,
              product.depositPercent,
              product.depositAmountVnd,
              priceDelta
            )
          : unitPriceVnd;

      const lineTotalVnd = unitPriceVnd * reqItem.quantity;
      subtotalVnd += lineTotalVnd;
      if (product.saleType === "PRE_ORDER") preorderSubtotalVnd += lineTotalVnd;
      else inStockSubtotalVnd += lineTotalVnd;
      totalDepositImmediate += unitDepositVnd * reqItem.quantity;

      preparedItems.push({
        productId: product.id,
        variantId: variant?.id ?? null,
        productName: product.name,
        productSlug: product.slug,
        productImage: variant?.imageUrl || product.images[0]?.url || null,
        variantName: variant?.name ?? null,
        saleType: product.saleType,
        paymentOption,
        releaseDate: product.releaseDate,
        quantity: reqItem.quantity,
        unitPriceVnd,
        depositVnd: unitDepositVnd,
        lineTotalVnd,
        hasPreorderSlotLimit: product.preorderSlots > 0,
      });
    }

    if (hasPreOrder && parsed.data.paymentMethod === "COD") {
      return NextResponse.json(
        {
          error:
            "Đơn có sản phẩm Pre-order cần chuyển khoản đặt cọc hoặc thanh toán VietQR (không áp dụng COD toàn bộ).",
        },
        { status: 400 }
      );
    }

    // Calculate voucher against eligible subtotal ONLY
    let discountVnd = 0;
    let appliedVoucherCode: string | null = null;
    if (parsed.data.voucherCode) {
      const code = parsed.data.voucherCode.toUpperCase();
      const voucher = await prisma.voucher.findUnique({ where: { code } });
      const eligibleSubtotal =
        voucher?.applicableTo === "PRE_ORDER"
          ? preorderSubtotalVnd
          : voucher?.applicableTo === "IN_STOCK"
            ? inStockSubtotalVnd
            : subtotalVnd;

      if (
        voucher &&
        voucher.isActive &&
        voucher.usedCount < voucher.usageLimit &&
        (!voucher.expiresAt || voucher.expiresAt >= now) &&
        eligibleSubtotal > 0 &&
        eligibleSubtotal >= voucher.minOrderVnd
      ) {
        if (voucher.discountType === "PERCENT") {
          discountVnd = Math.round((eligibleSubtotal * voucher.discountValue) / 100);
          if (voucher.maxDiscountVnd && discountVnd > voucher.maxDiscountVnd) {
            discountVnd = voucher.maxDiscountVnd;
          }
        } else {
          discountVnd = voucher.discountValue;
        }
        discountVnd = Math.min(discountVnd, eligibleSubtotal);
        appliedVoucherCode = voucher.code;
      }
    }

    const shippingFeeVnd =
      subtotalVnd >= setting.freeShipThresholdVnd ? 0 : setting.domesticShipFeeVnd;
    const totalVnd = Math.max(0, subtotalVnd - discountVnd + shippingFeeVnd);

    let depositDueVnd = totalVnd;
    let initialStatus = "PENDING_PAYMENT";
    let initialLogTitle = "Tạo đơn hàng thành công";
    let initialLogNote = "Đang chờ khách hàng chuyển khoản qua mã VietQR.";

    if (parsed.data.paymentMethod === "COD") {
      depositDueVnd = 0;
      initialStatus = "CONFIRMED_COD";
      initialLogTitle = "Xác nhận đơn hàng COD";
      initialLogNote = `Khách thanh toán ${totalVnd.toLocaleString("vi-VN")}đ khi nhận hàng.`;
    } else if (parsed.data.paymentMethod === "VIETQR_DEPOSIT" && hasPreOrder) {
      depositDueVnd = Math.min(totalVnd, totalDepositImmediate);
      initialLogTitle = "Tạo đơn Pre-order thành công";
      initialLogNote = `Số tiền cần đặt cọc ngay: ${depositDueVnd.toLocaleString("vi-VN")}đ. Phần còn lại thanh toán khi hàng về kho VN.`;
    } else {
      depositDueVnd = totalVnd;
      initialLogNote = `Thanh toán đủ 100% qua VietQR: ${depositDueVnd.toLocaleString("vi-VN")}đ.`;
    }

    const orderKind =
      hasPreOrder && hasInStock ? "MIXED" : hasPreOrder ? "PRE_ORDER" : "IN_STOCK";

    let order = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const orderCode = generateOrderCode("NNN");
      try {
        order = await prisma.$transaction(async (tx) => {
          for (const item of preparedItems) {
            if (item.saleType === "IN_STOCK") {
              const updatedProduct = await tx.product.updateMany({
                where: {
                  id: item.productId,
                  isActive: true,
                  stock: { gte: item.quantity },
                },
                data: { stock: { decrement: item.quantity } },
              });
              if (updatedProduct.count === 0) {
                throw new OrderConflictError(
                  `Sản phẩm "${item.productName}" vừa hết hàng hoặc không đủ số lượng trong kho.`
                );
              }
            } else {
              // Pure Prisma atomic slot reservation (works identically on SQLite & Postgres)
              const updatedPreorder = await tx.product.updateMany({
                where: { id: item.productId, isActive: true },
                data: { preorderBooked: { increment: item.quantity } },
              });
              if (updatedPreorder.count === 0) {
                throw new OrderConflictError(
                  `Sản phẩm Pre-order "${item.productName}" không còn mở nhận đặt trước.`
                );
              }
              const fresh = await tx.product.findUnique({
                where: { id: item.productId },
                select: { preorderSlots: true, preorderBooked: true },
              });
              if (
                !fresh ||
                (fresh.preorderSlots > 0 && fresh.preorderBooked > fresh.preorderSlots)
              ) {
                throw new OrderConflictError(
                  `Sản phẩm Pre-order "${item.productName}" đã hết suất nhận đặt trước.`
                );
              }
            }

            if (item.variantId) {
              const updatedVariant = await tx.productVariant.updateMany({
                where: {
                  id: item.variantId,
                  stock: { gte: item.quantity },
                },
                data: { stock: { decrement: item.quantity } },
              });
              if (updatedVariant.count === 0) {
                throw new OrderConflictError(
                  `Phiên bản "${item.variantName}" của "${item.productName}" không còn đủ số lượng.`
                );
              }
            }
          }

          if (appliedVoucherCode) {
            // Pure Prisma atomic voucher increment + rollback guard (SQLite & Postgres safe)
            const voucherUpdated = await tx.voucher.updateMany({
              where: { code: appliedVoucherCode, isActive: true },
              data: { usedCount: { increment: 1 } },
            });
            if (voucherUpdated.count === 0) {
              throw new OrderConflictError(
                `Mã giảm giá ${appliedVoucherCode} không còn khả dụng.`
              );
            }
            const freshVoucher = await tx.voucher.findUnique({
              where: { code: appliedVoucherCode },
              select: { usedCount: true, usageLimit: true },
            });
            if (!freshVoucher || freshVoucher.usedCount > freshVoucher.usageLimit) {
              throw new OrderConflictError(
                `Mã giảm giá ${appliedVoucherCode} vừa hết lượt sử dụng. Vui lòng thử lại.`
              );
            }
          }

          return tx.order.create({
            data: {
              orderCode,
              userId: user?.id ?? null,
              customerName: parsed.data.customerName,
              customerPhone: parsed.data.customerPhone,
              customerEmail: parsed.data.customerEmail || user?.email || null,
              shippingAddress: parsed.data.shippingAddress,
              note: parsed.data.note || null,
              orderKind,
              paymentMethod: parsed.data.paymentMethod,
              subtotalVnd,
              discountVnd,
              shippingFeeVnd,
              totalVnd,
              depositDueVnd,
              paidAmountVnd: 0,
              remainingVnd: totalVnd,
              paymentStatus: "UNPAID",
              status: initialStatus,
              voucherCode: appliedVoucherCode,
              items: {
                create: preparedItems.map((it) => ({
                  productId: it.productId,
                  variantId: it.variantId,
                  productName: it.productName,
                  productSlug: it.productSlug,
                  productImage: it.productImage,
                  variantName: it.variantName,
                  saleType: it.saleType,
                  paymentOption: it.paymentOption,
                  releaseDate: it.releaseDate,
                  quantity: it.quantity,
                  unitPriceVnd: it.unitPriceVnd,
                  depositVnd: it.depositVnd,
                  lineTotalVnd: it.lineTotalVnd,
                })),
              },
              statusLogs: {
                create: [
                  {
                    status: initialStatus,
                    title: initialLogTitle,
                    note: initialLogNote,
                  },
                ],
              },
            },
            include: {
              items: true,
              statusLogs: true,
            },
          });
        });
        break;
      } catch (e) {
        if (
          e instanceof Prisma.PrismaClientKnownRequestError &&
          e.code === "P2002" &&
          attempt < 2
        ) {
          continue;
        }
        throw e;
      }
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    if (err instanceof OrderConflictError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("POST /api/orders error:", err);
    return NextResponse.json({ error: "Không thể tạo đơn hàng" }, { status: 500 });
  }
}
