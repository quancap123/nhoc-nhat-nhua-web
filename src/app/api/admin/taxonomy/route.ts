import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";

const schema = z.object({
  type: z.enum(["category", "brand", "series"]),
  name: z.string().trim().min(2, "Tên tối thiểu 2 ký tự"),
  nameJp: z.string().trim().optional(),
  description: z.string().trim().optional(),
});

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ" },
        { status: 400 }
      );
    }

    const slug = slugify(parsed.data.name);
    if (parsed.data.type === "category") {
      const item = await prisma.category.create({
        data: {
          slug,
          name: parsed.data.name,
          nameJp: parsed.data.nameJp || null,
          description: parsed.data.description || null,
          imageUrl: "/images/products/scale-samurai.jpg",
        },
      });
      return NextResponse.json({ item }, { status: 201 });
    }
    if (parsed.data.type === "brand") {
      const item = await prisma.brand.create({
        data: {
          slug,
          name: parsed.data.name,
          description: parsed.data.description || null,
        },
      });
      return NextResponse.json({ item }, { status: 201 });
    }
    const item = await prisma.series.create({
      data: {
        slug,
        name: parsed.data.name,
        nameJp: parsed.data.nameJp || null,
      },
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Mục này đã tồn tại (trùng tên/slug)" }, { status: 409 });
  }
}
