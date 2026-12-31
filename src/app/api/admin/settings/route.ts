import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const settingsSchema = z.object({
  shopName: z.string().trim().min(1, "Tên shop không được để trống"),
  jpyRateVnd: z.coerce.number().int().min(1, "Tỷ giá JPY phải lớn hơn 0"),
  proxyServiceFeePercent: z.coerce
    .number()
    .min(0, "Phí công mua hộ không được âm")
    .max(50, "Phí công mua hộ tối đa 50%"),
  jpToVnShipPerKgVnd: z.coerce.number().int().min(0, "Cước vận chuyển không được âm"),
  domesticShipFeeVnd: z.coerce.number().int().min(0, "Phí ship nội địa không được âm"),
  freeShipThresholdVnd: z.coerce.number().int().min(0, "Ngưỡng freeship không được âm"),
  bankBin: z.string().trim().min(4, "Mã BIN ngân hàng không hợp lệ"),
  bankName: z.string().trim().min(1, "Tên ngân hàng không được để trống"),
  bankAccountNumber: z.string().trim().min(4, "Số tài khoản không hợp lệ"),
  bankAccountName: z.string().trim().min(2, "Tên chủ tài khoản không hợp lệ"),
  hotline: z.string().trim().min(6, "Hotline không hợp lệ"),
  zaloUrl: z.string().trim().optional().default(""),
  address: z.string().trim().min(3, "Địa chỉ không hợp lệ"),
  announcementBar: z.string().trim().min(1, "Thông báo đầu trang không được để trống"),
});

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị" }, { status: 403 });
  }
  const setting = await prisma.shopSetting.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });
  return NextResponse.json({ setting });
}

export async function PATCH(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Cấu hình không hợp lệ" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const setting = await prisma.shopSetting.upsert({
      where: { id: "default" },
      update: data,
      create: { id: "default", ...data },
    });
    return NextResponse.json({ setting });
  } catch (err) {
    console.error("PATCH /api/admin/settings error:", err);
    return NextResponse.json({ error: "Không thể lưu cài đặt" }, { status: 400 });
  }
}
