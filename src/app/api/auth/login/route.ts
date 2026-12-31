import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { setSessionCookie, signSessionToken } from "@/lib/auth";
import {
  getClientIp,
  peekRateLimit,
  recordRateLimitHit,
  resetRateLimit,
} from "@/lib/rate-limit";

const loginSchema = z.object({
  email: z.string().trim().email("Email không hợp lệ"),
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

const LOGIN_WINDOW_MS = 15 * 60 * 1000;

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    // Only limit per-IP when behind a trusted proxy so unrelated local users don't block each other;
    // when TRUST_PROXY is off, per-email limiting still blocks brute-forcing any account regardless of headers.
    const ipKey = `login:ip:${ip}`;
    if (ip !== "direct") {
      const ipStatus = peekRateLimit(ipKey, 30, LOGIN_WINDOW_MS);
      if (!ipStatus.allowed) {
        return NextResponse.json(
          {
            error: `Quá nhiều lần thử đăng nhập. Vui lòng thử lại sau ${ipStatus.retryAfterSec} giây.`,
          },
          { status: 429 }
        );
      }
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Thông tin đăng nhập không hợp lệ" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    // Rate-limit independently by email so spoofed X-Forwarded-For headers CANNOT bypass protection
    const emailKey = `login:email:${email}`;
    const emailStatus = peekRateLimit(emailKey, 10, LOGIN_WINDOW_MS);
    if (!emailStatus.allowed) {
      return NextResponse.json(
        {
          error: `Tài khoản tạm khóa thử đăng nhập do sai quá nhiều lần. Vui lòng đợi ${emailStatus.retryAfterSec} giây.`,
        },
        { status: 429 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    const ok = user ? await bcrypt.compare(parsed.data.password, user.passwordHash) : false;

    if (!user || !ok) {
      recordRateLimitHit(emailKey, LOGIN_WINDOW_MS);
      if (ip !== "direct") recordRateLimitHit(ipKey, LOGIN_WINDOW_MS);
      return NextResponse.json(
        { error: "Email hoặc mật khẩu không chính xác" },
        { status: 401 }
      );
    }

    // Clear failed attempt counters on successful login
    resetRateLimit(emailKey);

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      tokenVersion: user.tokenVersion,
    });
    await setSessionCookie(token);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Lỗi đăng nhập" }, { status: 500 });
  }
}
