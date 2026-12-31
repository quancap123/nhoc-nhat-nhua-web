import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5, "Nội dung đánh giá tối thiểu 5 ký tự").max(1000),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để gửi đánh giá sản phẩm" },
        { status: 401 }
      );
    }

    const rl = checkRateLimit(`review:${user.id}`, 5, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Bạn gửi đánh giá quá nhanh. Vui lòng thử lại sau ít phút." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Đánh giá không hợp lệ" },
        { status: 400 }
      );
    }

    const purchased = await prisma.orderItem.findFirst({
      where: {
        productId: parsed.data.productId,
        order: { userId: user.id, status: { not: "CANCELLED" } },
      },
    });

    const review = await prisma.review.create({
      data: {
        productId: parsed.data.productId,
        userId: user.id,
        authorName: user.name,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        isVerified: Boolean(purchased),
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reviews error:", err);
    return NextResponse.json({ error: "Không thể gửi đánh giá" }, { status: 500 });
  }
}
