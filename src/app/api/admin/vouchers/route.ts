import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const createVoucherSchema = z.object({
  code: z.string().trim().min(3).max(24),
  description: z.string().trim().min(3),
  discountType: z.enum(["PERCENT", "FIXED"]),
  discountValue: z.number().int().min(1),
  maxDiscountVnd: z.number().int().optional().nullable(),
  minOrderVnd: z.number().int().min(0).default(0),
  applicableTo: z.enum(["ALL", "IN_STOCK", "PRE_ORDER"]).default("ALL"),
  usageLimit: z.number().int().min(1).default(100),
});

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị" }, { status: 403 });
  }
  const vouchers = await prisma.voucher.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ vouchers });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị" }, { status: 403 });
  }
  const body = await request.json();
  const parsed = createVoucherSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Thông tin voucher chưa hợp lệ" },
      { status: 400 }
    );
  }
  try {
    const voucher = await prisma.voucher.create({
      data: {
        ...parsed.data,
        code: parsed.data.code.toUpperCase(),
      },
    });
    return NextResponse.json({ voucher }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Mã giảm giá đã tồn tại" }, { status: 409 });
  }
}

export async function PATCH(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị" }, { status: 403 });
  }
  const { id, isActive } = await request.json();
  const voucher = await prisma.voucher.update({
    where: { id },
    data: { isActive: Boolean(isActive) },
  });
  return NextResponse.json({ voucher });
}
