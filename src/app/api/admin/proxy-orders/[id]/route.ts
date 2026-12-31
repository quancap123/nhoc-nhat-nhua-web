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

    const updated = await prisma.proxyOrderRequest.update({
      where: { id },
      data: {
        status: body.status,
        quotedTotalVnd:
          body.quotedTotalVnd !== undefined ? Number(body.quotedTotalVnd) || null : undefined,
        depositRequiredVnd:
          body.depositRequiredVnd !== undefined
            ? Number(body.depositRequiredVnd) || null
            : undefined,
        adminNote: body.adminNote !== undefined ? body.adminNote : undefined,
      },
    });

    return NextResponse.json({ request: updated });
  } catch (err) {
    console.error("PATCH /api/admin/proxy-orders/[id] error:", err);
    return NextResponse.json({ error: "Không thể cập nhật đơn order hộ" }, { status: 400 });
  }
}
