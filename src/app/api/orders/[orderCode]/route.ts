import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { maskAddress, maskName, maskPhone } from "@/lib/format";

export async function GET(
  request: Request,
  context: { params: Promise<{ orderCode: string }> }
) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`track:${ip}`, 25, 5 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Quá nhiều lượt tra cứu. Vui lòng thử lại sau ${rl.retryAfterSec} giây.` },
        { status: 429 }
      );
    }

    const { orderCode } = await context.params;
    const { searchParams } = new URL(request.url);
    const code = decodeURIComponent(orderCode).trim().toUpperCase();
    const phoneParam = (searchParams.get("phone") || "").replace(/\D/g, "");

    // Strictly require exact orderCode format (no phone-only or partial-phone enumeration)
    if (!code || !code.startsWith("NNN-")) {
      return NextResponse.json(
        { error: "Vui lòng nhập chính xác mã đơn hàng (bắt đầu bằng NNN-...)" },
        { status: 400 }
      );
    }

    const [order, currentUser] = await Promise.all([
      prisma.order.findUnique({
        where: { orderCode: code },
        include: {
          items: true,
          statusLogs: { orderBy: { createdAt: "asc" } },
        },
      }),
      getCurrentUser(),
    ]);

    if (!order) {
      return NextResponse.json(
        { error: "Không tìm thấy đơn hàng hoặc số điện thoại xác thực không khớp" },
        { status: 404 }
      );
    }

    const isOwnerOrAdmin =
      Boolean(currentUser) &&
      (currentUser!.role === "ADMIN" ||
        (order.userId && order.userId === currentUser!.id));

    if (!isOwnerOrAdmin) {
      const orderDigits = order.customerPhone.replace(/\D/g, "");
      const last4 = orderDigits.slice(-4);
      const phoneMatches =
        phoneParam.length >= 4 &&
        (phoneParam === orderDigits || phoneParam === last4);

      if (!phoneMatches) {
        return NextResponse.json(
          {
            error:
              "Vui lòng nhập đúng 4 số cuối (hoặc toàn bộ) số điện thoại đặt hàng để bảo vệ thông tin đơn hàng.",
          },
          { status: 403 }
        );
      }

      // Return masked PII for public lookup
      return NextResponse.json({
        order: {
          ...order,
          customerName: maskName(order.customerName),
          customerPhone: maskPhone(order.customerPhone),
          customerEmail: null,
          shippingAddress: maskAddress(order.shippingAddress),
        },
      });
    }

    return NextResponse.json({ order });
  } catch (err) {
    console.error("GET /api/orders/[orderCode] error:", err);
    return NextResponse.json({ error: "Lỗi tra cứu đơn hàng" }, { status: 500 });
  }
}
