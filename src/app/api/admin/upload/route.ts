import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { requireAdmin } from "@/lib/auth";

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

const UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads");

function detectImageExt(buf: Buffer): string | null {
  // JPEG: FF D8 FF
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "jpg";
  }
  // PNG: 89 50 4E 47
  if (
    buf.length >= 4 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return "png";
  }
  // WebP: RIFF....WEBP
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị" }, { status: 403 });
  }

  if (process.env.VERCEL === "1" || process.env.NETLIFY === "true") {
    return NextResponse.json(
      {
        error:
          "Môi trường serverless (Netlify/Vercel) không hỗ trợ lưu file ảnh trực tiếp trên ổ đĩa tạm. Vui lòng dán link ảnh (Cloudinary/Supabase Storage/Imgur) hoặc chọn bộ ảnh Studio có sẵn.",
      },
      { status: 400 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Vui lòng chọn tệp ảnh" }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Ảnh vượt quá dung lượng tối đa 5MB" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = detectImageExt(buffer);
    if (!ext) {
      return NextResponse.json(
        { error: "Chỉ chấp nhận tệp ảnh JPG, PNG hoặc WebP hợp lệ" },
        { status: 400 }
      );
    }

    // Store outside `public/` so files uploaded at runtime are immediately served
    // via `/api/uploads/[filename]` without requiring a Next.js rebuild.
    // Note: For serverless deployments (e.g. Vercel), swap this write for object storage (S3/Supabase/Cloudinary).
    await mkdir(UPLOAD_DIR, { recursive: true });
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
    await writeFile(path.join(UPLOAD_DIR, filename), buffer);

    return NextResponse.json({ url: `/api/uploads/${filename}` }, { status: 201 });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Không thể tải ảnh lên" }, { status: 500 });
  }
}
