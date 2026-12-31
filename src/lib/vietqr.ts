export interface VietQrParams {
  bankBin: string;
  accountNumber: string;
  accountName: string;
  amount: number;
  addInfo: string;
}

export function buildVietQrUrl({
  bankBin,
  accountNumber,
  accountName,
  amount,
  addInfo,
}: VietQrParams): string {
  const cleanBin = encodeURIComponent(bankBin.trim());
  const cleanAcc = encodeURIComponent(accountNumber.trim());
  const params = new URLSearchParams({
    amount: String(Math.max(0, Math.round(amount))),
    addInfo: addInfo.trim(),
    accountName: accountName.trim(),
  });
  return `https://img.vietqr.io/image/${cleanBin}-${cleanAcc}-compact2.png?${params.toString()}`;
}
