import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [product, user] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        brand: true,
        series: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: true,
        reviews: { where: { isHidden: false }, orderBy: { createdAt: "desc" } },
      },
    }),
    getCurrentUser(),
  ]);

  if (!product) {
    notFound();
  }

  const [related, wishlistRecord] = await Promise.all([
    prisma.product.findMany({
      where: {
        isActive: true,
        id: { not: product.id },
        OR: [{ categoryId: product.categoryId }, { seriesId: product.seriesId }],
      },
      take: 4,
      include: {
        brand: true,
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: true,
      },
    }),
    user
      ? prisma.wishlistItem.findUnique({
          where: { userId_productId: { userId: user.id, productId: product.id } },
        })
      : Promise.resolve(null),
  ]);

  const serializedProduct = {
    ...product,
    preorderDeadline: product.preorderDeadline
      ? product.preorderDeadline.toISOString()
      : null,
    reviews: product.reviews.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
  };

  return (
    <ProductDetailClient
      product={serializedProduct}
      related={related}
      initialWished={Boolean(wishlistRecord)}
    />
  );
}
