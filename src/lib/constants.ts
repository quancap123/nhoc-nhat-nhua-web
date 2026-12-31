export interface OrderStatusMeta {
  code: string;
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
  stepIndex: number;
}

export const ORDER_STATUS_MAP: Record<string, OrderStatusMeta> = {
  PENDING_PAYMENT: {
    code: "PENDING_PAYMENT",
    label: "Chờ thanh toán / xác nhận cọc",
    shortLabel: "Chờ thanh toán",
    description: "Vui lòng chuyển khoản đúng số tiền hiển thị để shop giữ suất & xử lý đơn.",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    stepIndex: 0,
  },
  DEPOSIT_PAID: {
    code: "DEPOSIT_PAID",
    label: "Đã nhận tiền cọc",
    shortLabel: "Đã cọc",
    description: "Shop đã xác nhận khoản cọc. Suất Pre-order của bạn đã được giữ chắc chắn.",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    stepIndex: 1,
  },
  FULLY_PAID: {
    code: "FULLY_PAID",
    label: "Đã thanh toán đủ 100%",
    shortLabel: "Đã thanh toán đủ",
    description: "Đơn hàng đã thanh toán đầy đủ và đang được chuẩn bị.",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    stepIndex: 1,
  },
  CONFIRMED_COD: {
    code: "CONFIRMED_COD",
    label: "Đã xác nhận đơn COD",
    shortLabel: "Xác nhận COD",
    description: "Đơn hàng có sẵn đã được xác nhận thanh toán khi nhận hàng.",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    stepIndex: 1,
  },
  ORDERED_IN_JAPAN: {
    code: "ORDERED_IN_JAPAN",
    label: "Đã chốt hàng tại Nhật Bản",
    shortLabel: "Đã chốt tại Nhật",
    description: "Hàng đã được đặt trực tiếp với đại lý/nhà phát hành tại Nhật.",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    stepIndex: 2,
  },
  SHIPPING_FROM_JAPAN: {
    code: "SHIPPING_FROM_JAPAN",
    label: "Đang vận chuyển từ Nhật về VN",
    shortLabel: "Đang về VN",
    description: "Kiện hàng đã xuất kho Nhật Bản và đang trên đường về kho Việt Nam.",
    badgeClass: "bg-violet-50 text-violet-700 border-violet-200",
    stepIndex: 3,
  },
  ARRIVED_VN_WAREHOUSE: {
    code: "ARRIVED_VN_WAREHOUSE",
    label: "Đã về kho VN — Chờ tất toán",
    shortLabel: "Về kho VN",
    description: "Figure đã về tới kho Nhóc Nhặt Nhựa! Vui lòng hoàn tất số tiền còn lại (nếu có) để shop giao ngay.",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-300",
    stepIndex: 4,
  },
  READY_TO_SHIP: {
    code: "READY_TO_SHIP",
    label: "Đang đóng gói chống sốc",
    shortLabel: "Đang đóng gói",
    description: "Kho đang bọc 2 lớp xốp nổ + thùng carton cứng bảo vệ góc hộp.",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    stepIndex: 4,
  },
  SHIPPING_DOMESTIC: {
    code: "SHIPPING_DOMESTIC",
    label: "Đang giao hàng nội địa",
    shortLabel: "Đang giao hàng",
    description: "Đơn vị vận chuyển đang giao kiện hàng tới địa chỉ của bạn.",
    badgeClass: "bg-cyan-50 text-cyan-700 border-cyan-200",
    stepIndex: 5,
  },
  COMPLETED: {
    code: "COMPLETED",
    label: "Hoàn thành",
    shortLabel: "Hoàn thành",
    description: "Khách đã nhận hàng thành công. Cảm ơn bạn đã tin tưởng Nhóc Nhặt Nhựa!",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    stepIndex: 6,
  },
  CANCELLED: {
    code: "CANCELLED",
    label: "Đã hủy",
    shortLabel: "Đã hủy",
    description: "Đơn hàng đã bị hủy.",
    badgeClass: "bg-zinc-100 text-zinc-600 border-zinc-200",
    stepIndex: -1,
  },
};

export const PAYMENT_STATUS_MAP: Record<string, { code: string; label: string; badgeClass: string }> = {
  UNPAID: {
    code: "UNPAID",
    label: "Chưa thanh toán",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  DEPOSIT_PAID: {
    code: "DEPOSIT_PAID",
    label: "Đã cọc",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  PAID: {
    code: "PAID",
    label: "Đã thu đủ",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

export function derivePaymentStatus(paidAmountVnd: number, totalVnd: number): "UNPAID" | "DEPOSIT_PAID" | "PAID" {
  if (paidAmountVnd >= totalVnd && totalVnd >= 0) return "PAID";
  if (paidAmountVnd > 0) return "DEPOSIT_PAID";
  return "UNPAID";
}

export const VALID_ORDER_STATUSES = Object.keys(ORDER_STATUS_MAP);

export const ALLOWED_ORDER_STATUS_TRANSITIONS: Record<string, string[]> = {
  PENDING_PAYMENT: ["PENDING_PAYMENT", "DEPOSIT_PAID", "FULLY_PAID", "CONFIRMED_COD", "CANCELLED"],
  DEPOSIT_PAID: ["DEPOSIT_PAID", "FULLY_PAID", "ORDERED_IN_JAPAN", "CANCELLED"],
  FULLY_PAID: ["FULLY_PAID", "ORDERED_IN_JAPAN", "READY_TO_SHIP", "CANCELLED"],
  CONFIRMED_COD: ["CONFIRMED_COD", "READY_TO_SHIP", "SHIPPING_DOMESTIC", "CANCELLED"],
  ORDERED_IN_JAPAN: ["ORDERED_IN_JAPAN", "SHIPPING_FROM_JAPAN", "ARRIVED_VN_WAREHOUSE", "CANCELLED"],
  SHIPPING_FROM_JAPAN: ["SHIPPING_FROM_JAPAN", "ARRIVED_VN_WAREHOUSE"],
  ARRIVED_VN_WAREHOUSE: ["ARRIVED_VN_WAREHOUSE", "READY_TO_SHIP", "SHIPPING_DOMESTIC"],
  READY_TO_SHIP: ["READY_TO_SHIP", "SHIPPING_DOMESTIC", "CANCELLED"],
  SHIPPING_DOMESTIC: ["SHIPPING_DOMESTIC", "COMPLETED"],
  COMPLETED: ["COMPLETED"],
  CANCELLED: ["CANCELLED"],
};

export function isValidOrderStatusTransition(from: string, to: string): boolean {
  if (!ORDER_STATUS_MAP[to]) return false;
  const allowed = ALLOWED_ORDER_STATUS_TRANSITIONS[from];
  if (!allowed) return false;
  return allowed.includes(to);
}

export const PREORDER_TIMELINE_STEPS = [
  { key: "PENDING_PAYMENT", label: "Tạo đơn", sub: "Chờ cọc/TT" },
  { key: "DEPOSIT_PAID", label: "Đã xác nhận cọc", sub: "Giữ suất" },
  { key: "ORDERED_IN_JAPAN", label: "Chốt tại Nhật", sub: "Đại lý JP" },
  { key: "SHIPPING_FROM_JAPAN", label: "Về Việt Nam", sub: "Bay / Tàu JP→VN" },
  { key: "ARRIVED_VN_WAREHOUSE", label: "Sẵn kho VN", sub: "Kiểm hộp & Tất toán" },
  { key: "SHIPPING_DOMESTIC", label: "Đang giao", sub: "Chống sốc 2 lớp" },
  { key: "COMPLETED", label: "Hoàn thành", sub: "Nhận hàng" },
];

export const INSTOCK_TIMELINE_STEPS = [
  { key: "PENDING_PAYMENT", label: "Đặt hàng", sub: "Tiếp nhận" },
  { key: "FULLY_PAID", label: "Xác nhận", sub: "Thanh toán / COD" },
  { key: "READY_TO_SHIP", label: "Đóng gói", sub: "Chống sốc 2 lớp" },
  { key: "SHIPPING_DOMESTIC", label: "Đang giao", sub: "ĐVVC nội địa" },
  { key: "COMPLETED", label: "Hoàn thành", sub: "Nhận hàng" },
];

export const PROXY_SITES = [
  { id: "MERCARI", label: "Mercari JP", desc: "Chợ đồ 2nd/like-new lớn nhất Nhật Bản" },
  { id: "AMIAMI", label: "AmiAmi", desc: "Siêu thị Figure mới & Pre-owned hạng A/B" },
  { id: "YAHOO_AUCTIONS", label: "Yahoo! Auctions JP", desc: "Đấu giá hàng hiếm, Last One, Resin" },
  { id: "MANDARAKE", label: "Mandarake", desc: "Chuyên đồ sưu tầm cổ & hiếm tại Akihabara" },
  { id: "AMAZON_JP", label: "Amazon Japan", desc: "Đặt hàng nhanh trực tiếp Amazon Nhật" },
  { id: "OTHER", label: "Website Nhật khác", desc: "Good Smile Online, Premium Bandai, Surugaya..." },
] as const;

export const PROXY_STATUS_MAP: Record<string, { label: string; badgeClass: string }> = {
  SUBMITTED: { label: "Mới gửi — Chờ báo giá", badgeClass: "bg-amber-50 text-amber-700 border-amber-200" },
  QUOTED: { label: "Đã báo giá — Chờ cọc", badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  DEPOSIT_PAID: { label: "Đã cọc — Đang mua tại Nhật", badgeClass: "bg-blue-50 text-blue-700 border-blue-200" },
  PURCHASED_JP: { label: "Đã mua thành công tại Nhật", badgeClass: "bg-violet-50 text-violet-700 border-violet-200" },
  SHIPPING_VN: { label: "Đang vận chuyển JP → VN", badgeClass: "bg-cyan-50 text-cyan-700 border-cyan-200" },
  ARRIVED_VN: { label: "Đã về kho VN", badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  COMPLETED: { label: "Hoàn thành", badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  CANCELLED: { label: "Đã hủy", badgeClass: "bg-zinc-100 text-zinc-600 border-zinc-200" },
};
