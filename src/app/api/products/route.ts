import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const saleType = searchParams.get("saleType"); // IN_STOCK | PRE_ORDER
    const category = searchParams.get("category");
    const brand = searchParams.get("brand");
    const series = searchParams.get("series");
    const scale = searchParams.get("scale");
    const search = searchParams.get("search")?.trim();
    const sort = searchParams.get("sort") || "featured";
    const minPrice = Number(searchParams.get("minPrice") || 0);
    const maxPrice = Number(searchParams.get("maxPrice") || 0);
    const limit = Math.min(60, Math.max(1, Number(searchParams.get("limit") || 24)));

    const where: Prisma.ProductWhereInput = { isActive: true };

    if (saleType === "IN_STOCK" || saleType === "PRE_ORDER") {
      where.saleType = saleType;
    }
    if (category) {
      where.category = { slug: category };
    }
    if (brand) {
      where.brand = { slug: brand };
    }
    if (series) {
      where.series = { slug: series };
    }
    if (scale) {
      where.scale = scale;
    }
    if (minPrice > 0 || maxPrice > 0) {
      where.priceVnd = {};
      if (minPrice > 0) where.priceVnd.gte = minPrice;
      if (maxPrice > 0) where.priceVnd.lte = maxPrice;
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { subtitle: { contains: search } },
        { sku: { contains: search } },
        { brand: { name: { contains: search } } },
        { series: { name: { contains: search } } },
        { category: { name: { contains: search } } },
      ];
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput[] = [
      { isFeatured: "desc" },
      { createdAt: "desc" },
    ];
    if (sort === "price_asc") orderBy = [{ priceVnd: "asc" }];
    else if (sort === "price_desc") orderBy = [{ priceVnd: "desc" }];
    else if (sort === "newest") orderBy = [{ createdAt: "desc" }];
    else if (sort === "deadline") orderBy = [{ preorderDeadline: "asc" }, { createdAt: "desc" }];

    const [products, categories, brands, seriesList] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        take: limit,
        include: {
          category: true,
          brand: true,
          series: true,
          images: { orderBy: { sortOrder: "asc" } },
          variants: true,
        },
      }),
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.brand.findMany({ orderBy: { name: "asc" } }),
      prisma.series.findMany({ orderBy: { name: "asc" } }),
    ]);

    return NextResponse.json({
      products,
      filters: { categories, brands, series: seriesList },
    });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json({ error: "Không thể tải danh sách sản phẩm" }, { status: 500 });
  }
}
