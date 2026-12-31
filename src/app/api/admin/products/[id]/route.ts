import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị" }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.product.findUnique({
      where: { id },
      include: { variants: true, images: { orderBy: { sortOrder: "asc" } } },
    });
    if (!existing) {
      return NextResponse.json({ error: "Không tìm thấy sản phẩm" }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    const fields = [
      "name",
      "subtitle",
      "saleType",
      "priceVnd",
      "priceJpy",
      "originalPriceVnd",
      "depositPercent",
      "depositAmountVnd",
      "releaseDate",
      "releaseQuarter",
      "scale",
      "heightCm",
      "material",
      "stock",
      "preorderSlots",
      "isFeatured",
      "isHot",
      "isActive",
      "description",
      "categoryId",
      "brandId",
      "seriesId",
    ];
    for (const f of fields) {
      if (f in body) data[f] = body[f];
    }
    if ("preorderDeadline" in body) {
      data.preorderDeadline = body.preorderDeadline
        ? new Date(body.preorderDeadline)
        : null;
    }

    const product = await prisma.$transaction(async (tx) => {
      // Explicit variant stock/price edits
      if (Array.isArray(body.variants) && body.variants.length > 0) {
        for (const v of body.variants) {
          if (v && typeof v.id === "string") {
            await tx.productVariant.updateMany({
              where: { id: v.id, productId: id },
              data: {
                name: typeof v.name === "string" && v.name.trim() ? v.name.trim() : undefined,
                priceDeltaVnd:
                  typeof v.priceDeltaVnd === "number" ? Math.round(v.priceDeltaVnd) : undefined,
                stock:
                  typeof v.stock === "number" ? Math.max(0, Math.round(v.stock)) : undefined,
              },
            });
          }
        }
      } else if (existing.variants.length === 1) {
        // Keep single default variant stock automatically synchronized with product stock / slots
        const nextSaleType = (body.saleType ?? existing.saleType) as string;
        if ("stock" in body && nextSaleType === "IN_STOCK" && typeof body.stock === "number") {
          await tx.productVariant.update({
            where: { id: existing.variants[0].id },
            data: { stock: Math.max(0, Math.round(body.stock)) },
          });
        } else if (
          "preorderSlots" in body &&
          nextSaleType === "PRE_ORDER" &&
          typeof body.preorderSlots === "number"
        ) {
          await tx.productVariant.update({
            where: { id: existing.variants[0].id },
            data: { stock: Math.max(1, Math.round(body.preorderSlots)) },
          });
        } else if ("saleType" in body && body.saleType === "IN_STOCK" && typeof body.stock === "number") {
          await tx.productVariant.update({
            where: { id: existing.variants[0].id },
            data: { stock: Math.max(0, Math.round(body.stock)) },
          });
        }
      }

      if (body.imageUrl && typeof body.imageUrl === "string") {
        const firstImg = existing.images[0];
        if (firstImg) {
          await tx.productImage.update({
            where: { id: firstImg.id },
            data: { url: body.imageUrl },
          });
        } else {
          await tx.productImage.create({
            data: { productId: id, url: body.imageUrl, alt: existing.name, sortOrder: 0 },
          });
        }
      }

      return tx.product.update({
        where: { id },
        data,
        include: {
          category: true,
          brand: true,
          series: true,
          images: { orderBy: { sortOrder: "asc" } },
          variants: true,
        },
      });
    });

    return NextResponse.json({ product });
  } catch (err) {
    console.error("PATCH /api/admin/products/[id] error:", err);
    return NextResponse.json({ error: "Không thể cập nhật sản phẩm" }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị" }, { status: 403 });
  }

  const { id } = await context.params;
  // Soft-delete so historical order items and collector analytics remain intact
  const product = await prisma.product.update({
    where: { id },
    data: { isActive: false },
  });
  return NextResponse.json({ ok: true, product });
}
