import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateDepositVnd,
  calculateProxyEstimate,
  generateOrderCode,
} from "../src/lib/pricing";
import { buildVietQrUrl } from "../src/lib/vietqr";
import {
  isSafeHttpUrl,
  safeExternalUrl,
  maskPhone,
  maskAddress,
  maskName,
} from "../src/lib/format";
import { derivePaymentStatus, isValidOrderStatusTransition } from "../src/lib/constants";
import {
  checkRateLimit,
  getClientIp,
  peekRateLimit,
  recordRateLimitHit,
  resetRateLimit,
} from "../src/lib/rate-limit";

test("calculateDepositVnd rounds to 10,000 VND and honors fixed deposit when no variant delta", () => {
  assert.equal(calculateDepositVnd(4650000, 30, 1400000, 0), 1400000);
  // With variant delta (+650,000 => 5,300,000 * 30% = 1,590,000)
  assert.equal(calculateDepositVnd(4650000, 30, 1400000, 650000), 1590000);
  // Deposit never exceeds effective price
  assert.equal(calculateDepositVnd(500000, 100, 999999, 0), 500000);
});

test("calculateProxyEstimate supports 0% service fee and 0 shipping cleanly", () => {
  const res = calculateProxyEstimate({
    priceJpy: 10000,
    domesticShipJpy: 0,
    estimatedWeightKg: 1.0,
    quantity: 1,
    jpyRateVnd: 175,
    serviceFeePercent: 0,
    jpToVnShipPerKgVnd: 0,
  });
  assert.equal(res.merchandiseVnd, 1750000);
  assert.equal(res.serviceFeeVnd, 0);
  assert.equal(res.intlShipVnd, 0);
  assert.equal(res.estimatedTotalVnd, 1750000);
  assert.equal(res.suggestedDepositVnd, 880000);
});

test("generateOrderCode produces high-entropy 8-char suffix codes", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 500; i++) {
    const code = generateOrderCode("NNN");
    assert.match(code, /^NNN-\d{8}-[23456789A-HJ-NP-Z]{8}$/);
    seen.add(code);
  }
  assert.equal(seen.size, 500);
});

test("isSafeHttpUrl & safeExternalUrl reject javascript: and data: XSS URLs", () => {
  assert.equal(isSafeHttpUrl("https://jp.mercari.com/item/m12345"), true);
  assert.equal(isSafeHttpUrl("http://amiami.com/item/1"), true);
  assert.equal(isSafeHttpUrl("javascript:alert(1)"), false);
  assert.equal(isSafeHttpUrl("JAVASCRIPT:alert(1)"), false);
  assert.equal(isSafeHttpUrl("data:text/html,<script>alert(1)</script>"), false);
  assert.equal(safeExternalUrl("javascript:alert(1)"), "#");
});

test("PII masking helpers hide personal details for public tracking", () => {
  assert.equal(maskPhone("0912345678"), "091****678");
  assert.equal(maskName("Nguyễn Minh Khôi"), "Nguyễn *** Khôi");
  assert.equal(
    maskAddress("45 Lê Lợi, Phường Bến Nghé, Quận 1, TP. HCM"),
    "***, Quận 1, TP. HCM"
  );
});

test("isValidOrderStatusTransition blocks illegal jumps and cancelled resurrection", () => {
  assert.equal(isValidOrderStatusTransition("PENDING_PAYMENT", "DEPOSIT_PAID"), true);
  assert.equal(isValidOrderStatusTransition("PENDING_PAYMENT", "COMPLETED"), false);
  assert.equal(isValidOrderStatusTransition("CANCELLED", "FULLY_PAID"), false);
  assert.equal(isValidOrderStatusTransition("PENDING_PAYMENT", "FAKE_STATUS"), false);
  assert.equal(isValidOrderStatusTransition("ORDERED_IN_JAPAN", "SHIPPING_FROM_JAPAN"), true);
});

test("buildVietQrUrl encodes amount, memo, and account cleanly", () => {
  const url = buildVietQrUrl({
    bankBin: "970422",
    accountNumber: "0988686868",
    accountName: "NHOC NHAT NHUA",
    amount: 1400000,
    addInfo: "NNN-20261229-ABCDEF23",
  });
  assert.ok(url.startsWith("https://img.vietqr.io/image/970422-0988686868-compact2.png?"));
  assert.ok(url.includes("amount=1400000"));
  assert.ok(url.includes("addInfo=NNN-20261229-ABCDEF23"));
});

test("checkRateLimit enforces sliding window limit", () => {
  const key = `test-rl-${Date.now()}`;
  assert.equal(checkRateLimit(key, 2, 10000).allowed, true);
  assert.equal(checkRateLimit(key, 2, 10000).allowed, true);
  const blocked = checkRateLimit(key, 2, 10000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 1);
});

test("derivePaymentStatus maps paid amounts cleanly", () => {
  assert.equal(derivePaymentStatus(0, 1000000), "UNPAID");
  assert.equal(derivePaymentStatus(300000, 1000000), "DEPOSIT_PAID");
  assert.equal(derivePaymentStatus(1000000, 1000000), "PAID");
  assert.equal(derivePaymentStatus(1200000, 1000000), "PAID");
});

test("getClientIp ignores spoofed X-Forwarded-For unless TRUST_PROXY=true", () => {
  const prev = process.env.TRUST_PROXY;
  try {
    process.env.TRUST_PROXY = "false";
    const req = new Request("http://localhost:3000/api/auth/login", {
      headers: { "x-forwarded-for": "10.0.0.99" },
    });
    assert.equal(getClientIp(req), "direct");

    process.env.TRUST_PROXY = "true";
    assert.equal(getClientIp(req), "10.0.0.99");
  } finally {
    if (prev === undefined) delete process.env.TRUST_PROXY;
    else process.env.TRUST_PROXY = prev;
  }
});

test("peek/record/reset rate limit helpers work independently", () => {
  const key = `test-email-${Date.now()}`;
  assert.equal(peekRateLimit(key, 2, 10000).allowed, true);
  recordRateLimitHit(key, 10000);
  recordRateLimitHit(key, 10000);
  assert.equal(peekRateLimit(key, 2, 10000).allowed, false);
  resetRateLimit(key);
  assert.equal(peekRateLimit(key, 2, 10000).allowed, true);
});
