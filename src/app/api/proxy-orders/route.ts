import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { calculateProxyEstimate, generateOrderCode } from "@/lib/pricing";
import { isSafeHttpUrl } from "@/lib/format";

const proxyOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Vui lòng nhập họ tên"),
  customerPhone: z.string().trim().min(8, "Vui lòng nhập số điện thoại hợp lệ"),
  customerEmail: z.string().trim().email("Email không hợp lệ").optional().or(z.literal("")),
  sourceSite: z.enum([
    "MERCARI",
    "AMIAMI",
    "YAHOO_AUCTIONS",
    "MANDARAKE",
    "AMAZON_JP",
    "OTHER",
  ]),
  productUrl: z
    .string()
    .trim()
    .refine(isSafeHttpUrl, "Link sản phẩm phải bắt đầu bằng https:// hoặc http://"),
  itemName: z.string().trim().min(2, "Vui lòng nhập tên sản phẩm cần mua hộ"),
  priceJpy: z.number().int().min(100, "Giá Yên tối thiểu 100 JPY"),
  domesticShipJpy: z.number().int().min(0).default(0),
  estimatedWeightKg: z.number().min(0.1).max(30).default(0.8),
  quantity: z.number().int().min(1).max(20).default(1),
  customerNote: z.string().trim().optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Vui lòng đăng nhập" }, { status: 401 });
  }
  const requests = await prisma.proxyOrderRequest.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ requests });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = proxyOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Thông tin yêu cầu order hộ chưa hợp lệ" },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    const setting = await prisma.shopSetting.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    });

    const estimate = calculateProxyEstimate({
      priceJpy: parsed.data.priceJpy,
      domesticShipJpy: parsed.data.domesticShipJpy,
      estimatedWeightKg: parsed.data.estimatedWeightKg,
      quantity: parsed.data.quantity,
      jpyRateVnd: setting.jpyRateVnd,
      serviceFeePercent: setting.proxyServiceFeePercent,
      jpToVnShipPerKgVnd: setting.jpToVnShipPerKgVnd,
    });

    let proxyRequest = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        proxyRequest = await prisma.proxyOrderRequest.create({
          data: {
            requestCode: generateOrderCode("PRX"),
            userId: user?.id ?? null,
            customerName: parsed.data.customerName,
            customerPhone: parsed.data.customerPhone,
            customerEmail: parsed.data.customerEmail || user?.email || null,
            sourceSite: parsed.data.sourceSite,
            productUrl: parsed.data.productUrl,
            itemName: parsed.data.itemName,
            priceJpy: parsed.data.priceJpy,
            domesticShipJpy: parsed.data.domesticShipJpy,
            estimatedWeightKg: parsed.data.estimatedWeightKg,
            quantity: parsed.data.quantity,
            exchangeRate: setting.jpyRateVnd,
            serviceFeePercent: setting.proxyServiceFeePercent,
            estimatedTotalVnd: estimate.estimatedTotalVnd,
            depositRequiredVnd: estimate.suggestedDepositVnd,
            customerNote: parsed.data.customerNote || null,
            status: "SUBMITTED",
          },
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

    return NextResponse.json({ request: proxyRequest, estimate }, { status: 201 });
  } catch (err) {
    console.error("POST /api/proxy-orders error:", err);
    return NextResponse.json({ error: "Không thể gửi yêu cầu order hộ" }, { status: 500 });
  }
}
