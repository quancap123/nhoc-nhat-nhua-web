import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const validateSchema = z.object({
  code: z.string().trim().min(1),
  subtotalVnd: z.number().nonnegative(),
  preorderSubtotalVnd: z.number().nonnegative().optional(),
  inStockSubtotalVnd: z.number().nonnegative().optional(),
  hasPreOrder: z.boolean().optional(),
  hasInStock: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = validateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Vui lòng nhập mã giảm giá" }, { status: 400 });
    }

    const code = parsed.data.code.toUpperCase();
    const voucher = await prisma.voucher.findUnique({ where: { code } });

    if (!voucher || !voucher.isActive) {
      return NextResponse.json(
        { error: "Mã giảm giá không tồn tại hoặc đã tắt" },
        { status: 404 }
      );
    }

    if (voucher.expiresAt && voucher.expiresAt < new Date()) {
      return NextResponse.json({ error: "Mã giảm giá đã hết hạn" }, { status: 400 });
    }

    if (voucher.usedCount >= voucher.usageLimit) {
      return NextResponse.json(
        { error: "Mã giảm giá đã hết lượt sử dụng" },
        { status: 400 }
      );
    }

    let eligibleSubtotal = parsed.data.subtotalVnd;
    if (voucher.applicableTo === "PRE_ORDER") {
      if (!parsed.data.hasPreOrder) {
        return NextResponse.json(
          { error: `Mã ${voucher.code} chỉ áp dụng cho sản phẩm Pre-order` },
          { status: 400 }
        );
      }
      eligibleSubtotal =
        parsed.data.preorderSubtotalVnd !== undefined
          ? parsed.data.preorderSubtotalVnd
          : parsed.data.subtotalVnd;
    } else if (voucher.applicableTo === "IN_STOCK") {
      if (!parsed.data.hasInStock) {
        return NextResponse.json(
          { error: `Mã ${voucher.code} chỉ áp dụng cho hàng có sẵn` },
          { status: 400 }
        );
      }
      eligibleSubtotal =
        parsed.data.inStockSubtotalVnd !== undefined
          ? parsed.data.inStockSubtotalVnd
          : parsed.data.subtotalVnd;
    }

    if (eligibleSubtotal < voucher.minOrderVnd) {
      return NextResponse.json(
        {
          error: `Giá trị hàng áp dụng tối thiểu ${voucher.minOrderVnd.toLocaleString("vi-VN")}đ mới dùng được mã ${voucher.code}`,
        },
        { status: 400 }
      );
    }

    let discountVnd = 0;
    if (voucher.discountType === "PERCENT") {
      discountVnd = Math.round((eligibleSubtotal * voucher.discountValue) / 100);
      if (voucher.maxDiscountVnd && discountVnd > voucher.maxDiscountVnd) {
        discountVnd = voucher.maxDiscountVnd;
      }
    } else {
      discountVnd = voucher.discountValue;
    }

    discountVnd = Math.min(discountVnd, eligibleSubtotal);

    return NextResponse.json({
      valid: true,
      voucher: {
        code: voucher.code,
        description: voucher.description,
        discountType: voucher.discountType,
        discountValue: voucher.discountValue,
        applicableTo: voucher.applicableTo,
      },
      eligibleSubtotalVnd: eligibleSubtotal,
      discountVnd,
    });
  } catch (err) {
    console.error("Voucher validate error:", err);
    return NextResponse.json({ error: "Lỗi kiểm tra mã giảm giá" }, { status: 500 });
  }
}
