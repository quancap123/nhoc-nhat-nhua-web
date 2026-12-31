import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị" }, { status: 403 });
  }

  const [
    orders,
    productCount,
    preorderProductCount,
    pendingProxyCount,
    recentOrders,
    lowStockProducts,
    recentProxyRequests,
  ] = await Promise.all([
    prisma.order.findMany({
      where: { status: { not: "CANCELLED" } },
      select: {
        totalVnd: true,
        paidAmountVnd: true,
        remainingVnd: true,
        paymentStatus: true,
        status: true,
        orderKind: true,
      },
    }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.count({ where: { isActive: true, saleType: "PRE_ORDER" } }),
    prisma.proxyOrderRequest.count({
      where: { status: { in: ["SUBMITTED", "QUOTED"] } },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { items: true },
    }),
    prisma.product.findMany({
      where: {
        isActive: true,
        OR: [
          { saleType: "IN_STOCK", stock: { lte: 5 } },
          { saleType: "PRE_ORDER", preorderSlots: { gt: 0 } },
        ],
      },
      orderBy: { updatedAt: "desc" },
      take: 6,
      include: { brand: true, images: { take: 1, orderBy: { sortOrder: "asc" } } },
    }),
    prisma.proxyOrderRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const totalOrderValue = orders.reduce((s, o) => s + o.totalVnd, 0);
  const totalCollectedVnd = orders.reduce((s, o) => s + o.paidAmountVnd, 0);
  const totalReceivableVnd = orders
    .filter((o) => o.paymentStatus !== "PAID")
    .reduce((s, o) => s + o.remainingVnd, 0);
  const pendingPaymentCount = orders.filter((o) => o.paymentStatus === "UNPAID").length;

  return NextResponse.json({
    stats: {
      totalOrderValue,
      totalCollectedVnd,
      totalReceivableVnd,
      totalOrders: orders.length,
      pendingPaymentCount,
      productCount,
      preorderProductCount,
      pendingProxyCount,
    },
    recentOrders,
    lowStockProducts,
    recentProxyRequests,
  });
}
