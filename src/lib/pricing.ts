import crypto from "crypto";

export function calculateDepositVnd(
  unitPriceVnd: number,
  depositPercent: number,
  fixedDepositAmountVnd?: number | null,
  variantDeltaVnd = 0
): number {
  const effectivePrice = Math.max(0, unitPriceVnd + variantDeltaVnd);
  if (fixedDepositAmountVnd && fixedDepositAmountVnd > 0 && variantDeltaVnd === 0) {
    return Math.min(effectivePrice, fixedDepositAmountVnd);
  }
  const raw = (effectivePrice * Math.max(10, Math.min(100, depositPercent || 30))) / 100;
  // Round to nearest 10,000 VND for clean collector deposits
  return Math.min(effectivePrice, Math.round(raw / 10000) * 10000);
}

export interface ProxyEstimateInput {
  priceJpy: number;
  domesticShipJpy: number;
  estimatedWeightKg: number;
  quantity: number;
  jpyRateVnd: number;
  serviceFeePercent: number;
  jpToVnShipPerKgVnd: number;
}

export interface ProxyEstimateResult {
  merchandiseVnd: number;
  domesticShipVnd: number;
  serviceFeeVnd: number;
  intlShipVnd: number;
  estimatedTotalVnd: number;
  suggestedDepositVnd: number;
}

export function calculateProxyEstimate(input: ProxyEstimateInput): ProxyEstimateResult {
  const qty = Math.max(1, input.quantity || 1);
  const priceJpy = Math.max(0, input.priceJpy || 0) * qty;
  const domJpy = Math.max(0, input.domesticShipJpy || 0);
  const weight = Math.max(0.1, input.estimatedWeightKg || 0.5) * qty;

  const merchandiseVnd = Math.round(priceJpy * input.jpyRateVnd);
  const domesticShipVnd = Math.round(domJpy * input.jpyRateVnd);
  const serviceFeeVnd = Math.round(
    ((merchandiseVnd + domesticShipVnd) * Math.max(0, input.serviceFeePercent)) / 100
  );
  const intlShipVnd = Math.round(weight * Math.max(0, input.jpToVnShipPerKgVnd));

  const rawTotal = merchandiseVnd + domesticShipVnd + serviceFeeVnd + intlShipVnd;
  const estimatedTotalVnd = Math.round(rawTotal / 1000) * 1000;
  const suggestedDepositVnd = Math.round((estimatedTotalVnd * 0.5) / 10000) * 10000;

  return {
    merchandiseVnd,
    domesticShipVnd,
    serviceFeeVnd,
    intlShipVnd,
    estimatedTotalVnd,
    suggestedDepositVnd,
  };
}

const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // Ambiguity-free Base32

export function generateOrderCode(prefix = "NNN"): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const bytes = crypto.randomBytes(8);
  let rand = "";
  for (let i = 0; i < 8; i++) {
    rand += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `${prefix}-${y}${m}${d}-${rand}`;
}
