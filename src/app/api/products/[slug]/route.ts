import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        brand: true,
        series: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: true,
        reviews: {
          where: { isHidden: false },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Không tìm thấy sản phẩm" }, { status: 404 });
    }

    const related = await prisma.product.findMany({
      where: {
        isActive: true,
        id: { not: product.id },
        OR: [{ categoryId: product.categoryId }, { seriesId: product.seriesId }],
      },
      take: 4,
      include: {
        category: true,
        brand: true,
        images: { orderBy: { sortOrder: "asc" } },
      },
    });

    return NextResponse.json({ product, related });
  } catch (err) {
    console.error("GET /api/products/[slug] error:", err);
    return NextResponse.json({ error: "Lỗi tải chi tiết sản phẩm" }, { status: 500 });
  }
}
