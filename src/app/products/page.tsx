import React, { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { CatalogClient } from "@/components/store/CatalogClient";

export const dynamic = "force-dynamic";

interface ProductsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const sp = await searchParams;
  const get = (k: string) => (typeof sp[k] === "string" ? sp[k] : undefined);

  const saleType = get("saleType");
  const category = get("category");
  const brand = get("brand");
  const series = get("series");
  const scale = get("scale");
  const search = get("search")?.trim();
  const sort = get("sort") || "featured";

  const where: Prisma.ProductWhereInput = { isActive: true };
  if (saleType === "IN_STOCK" || saleType === "PRE_ORDER") where.saleType = saleType;
  if (category) where.category = { slug: category };
  if (brand) where.brand = { slug: brand };
  if (series) where.series = { slug: series };
  if (scale) where.scale = scale;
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

  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-sm text-ink-muted">Đang tải danh mục...</div>}>
      <CatalogClient
        products={products}
        categories={categories}
        brands={brands}
        series={seriesList}
      />
    </Suspense>
  );
}
