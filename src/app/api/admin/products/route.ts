import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";

const createProductSchema = z.object({
  name: z.string().trim().min(3),
  subtitle: z.string().trim().optional().nullable(),
  sku: z.string().trim().min(2),
  saleType: z.enum(["IN_STOCK", "PRE_ORDER"]),
  priceVnd: z.number().int().min(1000),
  priceJpy: z.number().int().optional().nullable(),
  originalPriceVnd: z.number().int().optional().nullable(),
  depositPercent: z.number().int().min(10).max(100).default(30),
  depositAmountVnd: z.number().int().optional().nullable(),
  releaseDate: z.string().trim().optional().nullable(),
  releaseQuarter: z.string().trim().optional().nullable(),
  preorderDeadline: z.string().optional().nullable(),
  scale: z.string().trim().optional().nullable(),
  heightCm: z.string().trim().optional().nullable(),
  material: z.string().trim().optional().nullable(),
  authenticityNote: z.string().trim().optional().nullable(),
  stock: z.number().int().min(0).default(0),
  preorderSlots: z.number().int().min(0).default(0),
  isFeatured: z.boolean().default(false),
  isHot: z.boolean().default(false),
  description: z.string().trim().min(10),
  categoryId: z.string().min(1),
  brandId: z.string().min(1),
  seriesId: z.string().min(1),
  imageUrl: z.string().trim().min(1),
  variants: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        priceDeltaVnd: z.number().int().default(0),
        stock: z.number().int().min(0).default(5),
      })
    )
    .optional(),
});

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search")?.trim();
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 50)));

  const where = search
    ? {
        OR: [
          { name: { contains: search } },
          { sku: { contains: search } },
        ],
      }
    : undefined;

  const [products, total, categories, brands, series] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
      include: {
        category: true,
        brand: true,
        series: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: true,
      },
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.series.findMany({ orderBy: { name: "asc" } }),
  ]);

  return NextResponse.json({
    products,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    categories,
    brands,
    series,
  });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu sản phẩm chưa hợp lệ" },
        { status: 400 }
      );
    }

    const baseSlug = slugify(parsed.data.name);
    const exists = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const slug = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const product = await prisma.product.create({
      data: {
        slug,
        sku: parsed.data.sku,
        name: parsed.data.name,
        subtitle: parsed.data.subtitle || null,
        saleType: parsed.data.saleType,
        priceVnd: parsed.data.priceVnd,
        priceJpy: parsed.data.priceJpy || null,
        originalPriceVnd: parsed.data.originalPriceVnd || null,
        depositPercent: parsed.data.depositPercent,
        depositAmountVnd: parsed.data.depositAmountVnd || null,
        releaseDate:
          parsed.data.releaseDate ||
          (parsed.data.saleType === "IN_STOCK" ? "Sẵn kho VN" : "Q3/2027"),
        releaseQuarter: parsed.data.releaseQuarter || null,
        preorderDeadline: parsed.data.preorderDeadline
          ? new Date(parsed.data.preorderDeadline)
          : null,
        scale: parsed.data.scale || "1/7",
        heightCm: parsed.data.heightCm || null,
        material: parsed.data.material || "PVC & ABS sơn hoàn thiện",
        authenticityNote:
          parsed.data.authenticityNote ||
          "Chính hãng Nhật Bản — Tem bản quyền đầy đủ",
        stock: parsed.data.stock,
        preorderSlots: parsed.data.preorderSlots,
        isFeatured: parsed.data.isFeatured,
        isHot: parsed.data.isHot,
        description: parsed.data.description,
        categoryId: parsed.data.categoryId,
        brandId: parsed.data.brandId,
        seriesId: parsed.data.seriesId,
        images: {
          create: [{ url: parsed.data.imageUrl, alt: parsed.data.name, sortOrder: 0 }],
        },
        variants: {
          create:
            parsed.data.variants && parsed.data.variants.length > 0
              ? parsed.data.variants.map((v, idx) => ({
                  name: v.name,
                  priceDeltaVnd: v.priceDeltaVnd,
                  stock: v.stock,
                  isDefault: idx === 0,
                }))
              : [{ name: "Bản Thường", priceDeltaVnd: 0, stock: Math.max(1, parsed.data.stock || parsed.data.preorderSlots), isDefault: true }],
        },
      },
      include: { category: true, brand: true, series: true, images: true, variants: true },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/products error:", err);
    return NextResponse.json({ error: "Không thể tạo sản phẩm (kiểm tra trùng SKU)" }, { status: 400 });
  }
}
