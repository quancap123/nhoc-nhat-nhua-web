import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Nhoc Nhat Nhua database...");

  // 1. Shop Settings
  await prisma.shopSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      shopName: "Nhóc Nhặt Nhựa",
      jpyRateVnd: 175,
      proxyServiceFeePercent: 5,
      jpToVnShipPerKgVnd: 220000,
      domesticShipFeeVnd: 35000,
      freeShipThresholdVnd: 2000000,
      bankBin: "970422",
      bankName: "MB Bank",
      bankAccountNumber: "0988686868",
      bankAccountName: "NHOC NHAT NHUA COLLECTIBLES",
      hotline: "0909 686 899",
      zaloUrl: "https://zalo.me/0909686899",
      address: "128 Nguyễn Trãi, Quận 1, TP. Hồ Chí Minh",
      announcementBar:
        "Tỷ giá Order Nhật hôm nay: 1 JPY = 175 VNĐ · Miễn phí ship nội địa đơn từ 2.000.000đ · Pre-order cọc chỉ từ 30%",
    },
  });

  // 2. Users (Admin + Sample Customer)
  const adminHash = await bcrypt.hash("Admin@123", 10);
  const customerHash = await bcrypt.hash("Khach@123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@nhocnhatnhua.vn" },
    update: { passwordHash: adminHash, role: "ADMIN" },
    create: {
      email: "admin@nhocnhatnhua.vn",
      passwordHash: adminHash,
      name: "Admin Nhóc Nhặt Nhựa",
      phone: "0909686899",
      address: "128 Nguyễn Trãi, Quận 1, TP. Hồ Chí Minh",
      role: "ADMIN",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "khach@nhocnhatnhua.vn" },
    update: { passwordHash: customerHash },
    create: {
      email: "khach@nhocnhatnhua.vn",
      passwordHash: customerHash,
      name: "Nguyễn Minh Khôi",
      phone: "0912345678",
      address: "45 Lê Lợi, Phường Bến Nghé, Quận 1, TP. HCM",
      role: "CUSTOMER",
    },
  });

  // 3. Categories
  const categoryData = [
    {
      slug: "scale-figure",
      name: "Scale Figure",
      nameJp: "スケールフィギュア",
      description: "Tượng tỉ lệ 1/7, 1/6, 1/8 sơn hoàn thiện cao cấp từ các xưởng Nhật Bản",
      imageUrl: "/images/products/scale-samurai.jpg",
      sortOrder: 1,
    },
    {
      slug: "nendoroid",
      name: "Nendoroid",
      nameJp: "ねんどろいど",
      description: "Dòng figure Chibi thay mặt, phụ kiện đáng yêu của Good Smile Company",
      imageUrl: "/images/products/nendoroid-maid.jpg",
      sortOrder: 2,
    },
    {
      slug: "gunpla-model-kit",
      name: "Gunpla & Model Kit",
      nameJp: "ガンプラ・プラモデル",
      description: "Mô hình lắp ráp Bandai RG, MG, PG, MGEX & Kotobukiya chính hãng",
      imageUrl: "/images/products/gunpla-mecha.jpg",
      sortOrder: 3,
    },
    {
      slug: "figma-action",
      name: "Figma & Action Figure",
      nameJp: "アクションフィギュア",
      description: "Figure khớp cử động linh hoạt SHF, Figma, Revoltech",
      imageUrl: "/images/products/figma-action.jpg",
      sortOrder: 4,
    },
    {
      slug: "ichiban-kuji-prize",
      name: "Ichiban Kuji & Prize",
      nameJp: "一番くじ・プライズ",
      description: "Giải thưởng xổ số Ichiban Kuji & Banpresto săn trực tiếp tại Nhật",
      imageUrl: "/images/products/prize-shonen.jpg",
      sortOrder: 5,
    },
    {
      slug: "blindbox-gachapon",
      name: "Blind Box & Gachapon",
      nameJp: "ガチャポン・ミニフィギュア",
      description: "Đồ chơi sưu tầm mini, Gachapon nội địa Nhật & hộp mù chính hãng",
      imageUrl: "/images/products/blindbox-gacha.jpg",
      sortOrder: 6,
    },
  ];

  const categories: Record<string, string> = {};
  for (const c of categoryData) {
    const rec = await prisma.category.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
    categories[c.slug] = rec.id;
  }

  // 4. Brands
  const brandData = [
    { slug: "good-smile-company", name: "Good Smile Company", description: "Hãng figure hàng đầu Nhật Bản — cha đẻ Nendoroid & dòng Scale tỉ lệ cao cấp" },
    { slug: "bandai-spirits", name: "Bandai Spirits", description: "Ông lớn Gunpla, S.H.Figuarts, Metal Build và Ichiban Kuji" },
    { slug: "alter", name: "Alter", description: "Chuẩn mực đỉnh cao về điêu khắc và màu sơn Scale Figure Nhật Bản" },
    { slug: "megahouse", name: "MegaHouse", description: "Nổi tiếng với dòng P.O.P (Portrait.Of.Pirates), G.E.M. và Lookup" },
    { slug: "max-factory", name: "Max Factory", description: "Nhà sản xuất dòng khớp động Figma & Scale Figure tinh xảo" },
    { slug: "kotobukiya", name: "Kotobukiya", description: "Chuyên gia dòng ARTFX J, Frame Arms Girl và Bishoujo" },
    { slug: "aniplex", name: "Aniplex+", description: "Các phiên bản giới hạn độc quyền từ những siêu phẩm Anime" },
  ];

  const brands: Record<string, string> = {};
  for (const b of brandData) {
    const rec = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: b,
      create: b,
    });
    brands[b.slug] = rec.id;
  }

  // 5. Series
  const seriesData = [
    { slug: "jujutsu-kaisen", name: "Jujutsu Kaisen", nameJp: "呪術廻戦" },
    { slug: "one-piece", name: "One Piece", nameJp: "ワンピース" },
    { slug: "gundam", name: "Mobile Suit Gundam", nameJp: "機動戦士ガンダム" },
    { slug: "frieren", name: "Frieren: Beyond Journey's End", nameJp: "葬送のフリーレン" },
    { slug: "genshin-impact", name: "Genshin Impact", nameJp: "原神" },
    { slug: "hololive", name: "Hololive Production", nameJp: "ホロライブ" },
    { slug: "chainsaw-man", name: "Chainsaw Man", nameJp: "チェンソーマン" },
    { slug: "original-jp", name: "Original Japanese Artists", nameJp: "オリジナル" },
  ];

  const seriesMap: Record<string, string> = {};
  for (const s of seriesData) {
    const rec = await prisma.series.upsert({
      where: { slug: s.slug },
      update: s,
      create: s,
    });
    seriesMap[s.slug] = rec.id;
  }

  // 6. Products (16 rich Japanese Figure & Toy products)
  const now = new Date();
  const daysFromNow = (d: number) => new Date(now.getTime() + d * 86400000);

  const productsData = [
    {
      slug: "cyber-samurai-akane-1-7-scale-alter",
      sku: "ALT-SC-2027-01",
      name: "Akane: Crimson Blade Ver. 1/7 Scale Figure",
      subtitle: "Phiên bản giới hạn kèm đế trưng bày sơn mài Nhật",
      saleType: "PRE_ORDER",
      priceVnd: 4650000,
      priceJpy: 24800,
      originalPriceVnd: 4950000,
      depositPercent: 30,
      depositAmountVnd: 1400000,
      releaseDate: "07/2027",
      releaseQuarter: "Q3/2027",
      preorderDeadline: daysFromNow(12),
      scale: "1/7",
      heightCm: "25.5 cm",
      material: "PVC & ABS sơn hoàn thiện thủ công",
      authenticityNote: "Chính hãng Alter Nhật Bản · Nguyên seal hộp & tem bản quyền",
      stock: 0,
      preorderSlots: 20,
      preorderBooked: 14,
      isFeatured: true,
      isHot: true,
      categorySlug: "scale-figure",
      brandSlug: "alter",
      seriesSlug: "original-jp",
      images: ["/images/products/scale-samurai.jpg", "/images/hero-showcase.jpg"],
      variants: [
        { name: "Bản Thường (Standard Edition)", skuSuffix: "STD", priceDeltaVnd: 0, stock: 12, isDefault: true },
        { name: "Bản Deluxe (Kèm mặt thay thế & giá kiếm LED)", skuSuffix: "DLX", priceDeltaVnd: 650000, stock: 6, isDefault: false },
      ],
      description:
        "Tác phẩm 1/7 Scale đỉnh cao từ xưởng Alter Nhật Bản. Từng nếp gấp của bộ kimono đỏ thẫm pha chi tiết cơ khí cyber được điêu khắc sắc nét, lớp sơn bóng mờ tương phản cực kỳ tinh tế dưới ánh đèn tủ kính. Thanh katana có thể tháo rời khỏi bao kiếm.",
    },
    {
      slug: "frieren-astral-grimoire-1-7-scale-gsc",
      sku: "GSC-SC-2027-02",
      name: "Frieren: Astral Grimoire Ver. 1/7 Scale Figure",
      subtitle: "Good Smile Company · Kèm vòng ma pháp trong suốt",
      saleType: "PRE_ORDER",
      priceVnd: 4290000,
      priceJpy: 22800,
      originalPriceVnd: null,
      depositPercent: 30,
      depositAmountVnd: 1300000,
      releaseDate: "05/2027",
      releaseQuarter: "Q2/2027",
      preorderDeadline: daysFromNow(8),
      scale: "1/7",
      heightCm: "24.0 cm",
      material: "Plastic (PVC/ABS) + linh kiện Clear Resin",
      authenticityNote: "Chính hãng Good Smile Company · Kèm bonus độc quyền GSC Online",
      stock: 0,
      preorderSlots: 25,
      preorderBooked: 19,
      isFeatured: true,
      isHot: true,
      categorySlug: "scale-figure",
      brandSlug: "good-smile-company",
      seriesSlug: "frieren",
      images: ["/images/products/scale-mage.jpg"],
      variants: [
        { name: "Bản Thường", skuSuffix: "STD", priceDeltaVnd: 0, stock: 15, isDefault: true },
        { name: "Bản GSC Bonus (Kèm nền Acrylic đặc biệt)", skuSuffix: "GSCB", priceDeltaVnd: 420000, stock: 8, isDefault: false },
      ],
      description:
        "Tái hiện khung cảnh nàng pháp sư tóc bạc lơ lửng phía trên cuốn ma đạo thư cổ điển với vòng tròn phép thuật xanh dương bán trong suốt. Chi tiết viền áo mạ vàng ánh kim sắc sảo, xứng đáng là tâm điểm trong mọi tủ trưng bày.",
    },
    {
      slug: "nendoroid-sakura-neko-cafe-ver",
      sku: "GSC-ND-2510",
      name: "Nendoroid #2510 Sakura Mochi: Neko Cafe Ver.",
      subtitle: "3 biểu cảm thay thế · Phụ kiện ly Matcha & tai nghe mèo",
      saleType: "IN_STOCK",
      priceVnd: 1390000,
      priceJpy: 7200,
      originalPriceVnd: 1550000,
      depositPercent: 30,
      depositAmountVnd: null,
      releaseDate: "Sẵn kho VN",
      releaseQuarter: null,
      preorderDeadline: null,
      scale: "Non-scale",
      heightCm: "10.0 cm",
      material: "ABS & PVC sơn hoàn thiện, khớp cử động",
      authenticityNote: "Chính hãng Good Smile Company · Hàng mới 100% nguyên seal",
      stock: 9,
      preorderSlots: 0,
      preorderBooked: 0,
      isFeatured: true,
      isHot: true,
      categorySlug: "nendoroid",
      brandSlug: "good-smile-company",
      seriesSlug: "hololive",
      images: ["/images/products/nendoroid-maid.jpg"],
      variants: [
        { name: "Bản Thường Fullbox", skuSuffix: "STD", priceDeltaVnd: 0, stock: 7, isDefault: true },
        { name: "Kèm Đế Tròn Bonus Good Smile", skuSuffix: "BNS", priceDeltaVnd: 160000, stock: 2, isDefault: false },
      ],
      description:
        "Mẫu Nendoroid siêu đáng yêu với mái tóc hồng pastel buộc hai bên, tai nghe mèo trắng tháo rời được cùng bộ phụ kiện ly trà sữa Matcha mini. Đi kèm 3 khuôn mặt biểu cảm (cười tươi, nháy mắt, ngạc nhiên) và đế đứng trong suốt chuẩn GSC.",
    },
    {
      slug: "mgex-wing-seraphim-custom-1-100-bandai",
      sku: "BND-MGEX-004",
      name: "MGEX 1/100 Wing Seraphim Custom (Titanium Finish)",
      subtitle: "Bandai Spirits · Khung xương mạ vàng kim loại đa tầng",
      saleType: "IN_STOCK",
      priceVnd: 3850000,
      priceJpy: 19800,
      originalPriceVnd: 4100000,
      depositPercent: 30,
      depositAmountVnd: null,
      releaseDate: "Sẵn kho VN",
      releaseQuarter: null,
      preorderDeadline: null,
      scale: "1/100",
      heightCm: "21.5 cm",
      material: "PS, ABS, POM, linh kiện mạ kim loại & decal nước",
      authenticityNote: "Chính hãng Bandai Spirits (Tem xanh Nhật Bản)",
      stock: 5,
      preorderSlots: 0,
      preorderBooked: 0,
      isFeatured: true,
      isHot: true,
      categorySlug: "gunpla-model-kit",
      brandSlug: "bandai-spirits",
      seriesSlug: "gundam",
      images: ["/images/products/gunpla-mecha.jpg"],
      variants: [
        { name: "Hộp tiêu chuẩn + Action Base", skuSuffix: "STD", priceDeltaVnd: 0, stock: 5, isDefault: true },
        { name: "Combo kèm Kìm cắt GodHand + Bút kẻ lằn chìm", skuSuffix: "TOOL", priceDeltaVnd: 890000, stock: 3, isDefault: false },
      ],
      description:
        "Phiên bản Master Grade Extreme với độ chi tiết cơ khí đỉnh cao: khung xương trong mạ 3 sắc thái vàng ánh kim, bộ cánh phản lực đa lớp có thể xòe rộng ấn tượng kèm đế Action Base trong suốt ngay trong hộp.",
    },
    {
      slug: "figma-638-phantom-ronin-cyber-edition",
      sku: "MXF-FG-638",
      name: "Figma #638 Phantom Ronin — Tactical Cyber Edition",
      subtitle: "Max Factory · 24 khớp linh hoạt & Song kiếm năng lượng",
      saleType: "IN_STOCK",
      priceVnd: 2150000,
      priceJpy: 11500,
      originalPriceVnd: null,
      depositPercent: 30,
      depositAmountVnd: null,
      releaseDate: "Sẵn kho VN",
      releaseQuarter: null,
      preorderDeadline: null,
      scale: "1/12",
      heightCm: "15.5 cm",
      material: "PVC & ABS mềm dẻo tối ưu tạo dáng",
      authenticityNote: "Chính hãng Max Factory · Tem xác thực nội địa Nhật",
      stock: 6,
      preorderSlots: 0,
      preorderBooked: 0,
      isFeatured: true,
      isHot: false,
      categorySlug: "figma-action",
      brandSlug: "max-factory",
      seriesSlug: "chainsaw-man",
      images: ["/images/products/figma-action.jpg"],
      variants: [
        { name: "Bản Thường", skuSuffix: "STD", priceDeltaVnd: 0, stock: 6, isDefault: true },
      ],
      description:
        "Action figure tỉ lệ 1/12 thuộc dòng Figma danh tiếng. Hệ thống khớp vai và gối thế hệ mới cho phép tái hiện hoàn hảo tư thế quỳ chém tốc độ cao. Kèm 5 cặp bàn tay, 2 thanh kiếm năng lượng đỏ và giá đỡ khớp động Figma Stand.",
    },
    {
      slug: "crimson-dragon-shrine-guardian-1-6-diorama",
      sku: "ANP-DR-106",
      name: "Torii Spirit & Crimson Dragon 1/6 Collector Statue",
      subtitle: "Aniplex+ Limited · Tượng Diorama đánh số giới hạn 1.500 bản",
      saleType: "PRE_ORDER",
      priceVnd: 7490000,
      priceJpy: 39800,
      originalPriceVnd: 7900000,
      depositPercent: 35,
      depositAmountVnd: 2600000,
      releaseDate: "10/2027",
      releaseQuarter: "Q4/2027",
      preorderDeadline: daysFromNow(25),
      scale: "1/6",
      heightCm: "34.0 cm",
      material: "Polystone & Clear Resin cao cấp",
      authenticityNote: "Chính hãng Aniplex+ Nhật Bản · Kèm thẻ chứng nhận đánh số",
      stock: 0,
      preorderSlots: 8,
      preorderBooked: 5,
      isFeatured: true,
      isHot: true,
      categorySlug: "scale-figure",
      brandSlug: "aniplex",
      seriesSlug: "jujutsu-kaisen",
      images: ["/images/products/resin-dragon.jpg"],
      variants: [
        { name: "Bản Tiêu Chuẩn (Có thẻ đánh số)", skuSuffix: "STD", priceDeltaVnd: 0, stock: 5, isDefault: true },
        { name: "Bản Collector (Kèm đế tích hợp đèn LED USB-C)", skuSuffix: "LED", priceDeltaVnd: 950000, stock: 3, isDefault: false },
      ],
      description:
        "Siêu phẩm diorama 1/6 mang đậm hơi thở thần thoại Nhật Bản. Linh long đỏ bán trong suốt uốn lượn quanh cổng Torii phủ rêu đá được sơn chuyển sắc thủ công nhiều lớp, tạo chiều sâu thị giác ấn tượng từ mọi góc nhìn.",
    },
    {
      slug: "nendoroid-kuro-shinobi-scarf-edition",
      sku: "GSC-ND-2588",
      name: "Nendoroid #2588 Kurogane Shinobi: Crimson Scarf",
      subtitle: "Pre-order đợt 2 · Kèm hiệu ứng phi tiêu & khăn choàng bay",
      saleType: "PRE_ORDER",
      priceVnd: 1450000,
      priceJpy: 7600,
      originalPriceVnd: null,
      depositPercent: 30,
      depositAmountVnd: 450000,
      releaseDate: "04/2027",
      releaseQuarter: "Q2/2027",
      preorderDeadline: daysFromNow(6),
      scale: "Non-scale",
      heightCm: "10.0 cm",
      material: "PVC & ABS sơn hoàn thiện",
      authenticityNote: "Chính hãng Good Smile Company Nhật Bản",
      stock: 0,
      preorderSlots: 30,
      preorderBooked: 24,
      isFeatured: true,
      isHot: true,
      categorySlug: "nendoroid",
      brandSlug: "good-smile-company",
      seriesSlug: "jujutsu-kaisen",
      images: ["/images/products/nendoroid-ninja.jpg"],
      variants: [
        { name: "Bản Thường", skuSuffix: "STD", priceDeltaVnd: 0, stock: 20, isDefault: true },
        { name: "Kèm Phụ Kiện Kunai Mạ Bạc Bonus", skuSuffix: "BNS", priceDeltaVnd: 180000, stock: 10, isDefault: false },
      ],
      description:
        "Mẫu Nendoroid shinobi cực chất với chiếc khăn choàng đỏ có khớp xoay tạo hiệu ứng bay trong gió, đi kèm kunai, cuộn nhẫn thuật và 3 biểu cảm (ngầu lạnh lùng, chiến đấu, đỏ mặt).",
    },
    {
      slug: "ichiban-kuji-lightning-fist-prize-a",
      sku: "BND-IK-A09",
      name: "Ichiban Kuji Masterlise — Golden Thunder Hero (Giải A)",
      subtitle: "Bandai Spirits · Dòng Masterlise kích thước lớn kèm hiệu ứng sét",
      saleType: "IN_STOCK",
      priceVnd: 1680000,
      priceJpy: 8800,
      originalPriceVnd: 1850000,
      depositPercent: 30,
      depositAmountVnd: null,
      releaseDate: "Sẵn kho VN",
      releaseQuarter: null,
      preorderDeadline: null,
      scale: "Non-scale",
      heightCm: "23.0 cm",
      material: "PVC & ABS hiệu ứng trong suốt",
      authenticityNote: "Hàng săn trực tiếp tại Nhật (Tem vàng Toei / Bandai nội địa)",
      stock: 4,
      preorderSlots: 0,
      preorderBooked: 0,
      isFeatured: true,
      isHot: false,
      categorySlug: "ichiban-kuji-prize",
      brandSlug: "bandai-spirits",
      seriesSlug: "one-piece",
      images: ["/images/products/prize-shonen.jpg"],
      variants: [
        { name: "Giải A (Nguyên seal Nhật)", skuSuffix: "PRZA", priceDeltaVnd: 0, stock: 4, isDefault: true },
      ],
      description:
        "Giải A cao cấp thuộc dòng Masterlise nổi tiếng của Ichiban Kuji Nhật Bản. Tạo hình tung đòn giữa không trung sống động cùng luồng sấm sét vàng óng trong suốt cực kỳ bắt mắt, kích thước lớn tương đương Scale 1/8.",
    },
    {
      slug: "tokyo-shiba-maneki-blindbox-fullset-4",
      sku: "KTB-BB-014",
      name: "Bộ 4 Bé Shiba Ramen & Mèo Thần Tài Gachapon Nội Địa Nhật",
      subtitle: "Full set 4 mẫu không trùng · Sơn nhám pastel siêu mịn",
      saleType: "IN_STOCK",
      priceVnd: 680000,
      priceJpy: 3200,
      originalPriceVnd: 760000,
      depositPercent: 30,
      depositAmountVnd: null,
      releaseDate: "Sẵn kho VN",
      releaseQuarter: null,
      preorderDeadline: null,
      scale: "Mini",
      heightCm: "6.5 cm",
      material: "PVC Vinyl cao cấp an toàn",
      authenticityNote: "Hàng nội địa Nhật chính hãng kèm giấy giới thiệu từng mẫu",
      stock: 18,
      preorderSlots: 0,
      preorderBooked: 0,
      isFeatured: true,
      isHot: true,
      categorySlug: "blindbox-gachapon",
      brandSlug: "kotobukiya",
      seriesSlug: "original-jp",
      images: ["/images/products/blindbox-gacha.jpg"],
      variants: [
        { name: "1 Hộp Mù Ngẫu Nhiên (Blind Box)", skuSuffix: "SGL", priceDeltaVnd: -490000, stock: 24, isDefault: false },
        { name: "Full Set 4 Mẫu Đầy Đủ (Không trùng)", skuSuffix: "SET4", priceDeltaVnd: 0, stock: 18, isDefault: true },
      ],
      description:
        "Bộ sưu tập trang trí góc làm việc & kệ PC cực dễ thương gồm 2 bé Shiba đầu bếp mì Ramen & Samurai, cùng 2 bé Mèo Thần Tài Maneki-Neko khoác kimono hoa anh đào. Hoàn thiện lớp sơn matte mịn tay chuẩn đồ chơi thiết kế Nhật.",
    },
    {
      slug: "pop-maximum-crimson-emperor-megahouse",
      sku: "MGH-POP-2027",
      name: "P.O.P MAXIMUM — Crimson Emperor Deluxe 1/7 Scale",
      subtitle: "MegaHouse Exclusive · Hàng Pre-order giới hạn theo đợt",
      saleType: "PRE_ORDER",
      priceVnd: 6250000,
      priceJpy: 33000,
      originalPriceVnd: null,
      depositPercent: 30,
      depositAmountVnd: 1900000,
      releaseDate: "09/2027",
      releaseQuarter: "Q3/2027",
      preorderDeadline: daysFromNow(18),
      scale: "1/7",
      heightCm: "29.0 cm",
      material: "PVC & ABS cao cấp",
      authenticityNote: "Chính hãng MegaHouse Nhật Bản · Có thùng carton nâu vận chuyển (Shipper Box)",
      stock: 0,
      preorderSlots: 12,
      preorderBooked: 9,
      isFeatured: false,
      isHot: true,
      categorySlug: "scale-figure",
      brandSlug: "megahouse",
      seriesSlug: "one-piece",
      images: ["/images/products/resin-dragon.jpg", "/images/products/scale-samurai.jpg"],
      variants: [
        { name: "Nguyên seal + Shipper Box MegaHouse", skuSuffix: "STD", priceDeltaVnd: 0, stock: 12, isDefault: true },
      ],
      description:
        "Thuộc phân khúc MAXIMUM đắt giá nhất của nhà MegaHouse, nổi tiếng với kích thước hoành tráng, tạo hình uy quyền và khả năng giữ giá sưu tầm cực tốt sau khi đóng sổ phát hành.",
    },
    {
      slug: "rg-1-144-celestial-striker-ver-2",
      sku: "BND-RG-042",
      name: "RG 1/144 Celestial Striker Ver. 2.0 (Bandai Spirits)",
      subtitle: "Real Grade thế hệ mới · Khung xương chắc chắn không cần keo",
      saleType: "IN_STOCK",
      priceVnd: 980000,
      priceJpy: 4800,
      originalPriceVnd: 1090000,
      depositPercent: 30,
      depositAmountVnd: null,
      releaseDate: "Sẵn kho VN",
      releaseQuarter: null,
      preorderDeadline: null,
      scale: "1/144",
      heightCm: "13.5 cm",
      material: "PS, ABS nhựa màu tách chi tiết sẵn",
      authenticityNote: "Chính hãng Bandai Spirits · Sản xuất tại nhà máy Shizuoka, Nhật Bản",
      stock: 14,
      preorderSlots: 0,
      preorderBooked: 0,
      isFeatured: false,
      isHot: false,
      categorySlug: "gunpla-model-kit",
      brandSlug: "bandai-spirits",
      seriesSlug: "gundam",
      images: ["/images/products/gunpla-mecha.jpg"],
      variants: [
        { name: "Bản Tiêu Chuẩn", skuSuffix: "STD", priceDeltaVnd: 0, stock: 14, isDefault: true },
      ],
      description:
        "Dòng Real Grade 1/144 tỉ lệ nhỏ gọn nhưng sở hữu chi tiết phân mảnh giáp ngang ngửa Master Grade. Lắp ráp dạng bấm khớp (Snap-fit) không cần keo, phù hợp cả người mới chơi lẫn dân độ chuyên nghiệp.",
    },
    {
      slug: "artfx-j-lumina-starlight-1-8-kotobukiya",
      sku: "KTB-AFX-188",
      name: "ARTFX J Lumina: Starlight Arcana 1/8 Scale Figure",
      subtitle: "Kotobukiya · Kèm bonus gương mặt thay thế độc quyền",
      saleType: "PRE_ORDER",
      priceVnd: 3450000,
      priceJpy: 18500,
      originalPriceVnd: null,
      depositPercent: 30,
      depositAmountVnd: 1050000,
      releaseDate: "03/2027",
      releaseQuarter: "Q1/2027",
      preorderDeadline: daysFromNow(4),
      scale: "1/8",
      heightCm: "22.5 cm",
      material: "PVC & ABS hoàn thiện cao cấp",
      authenticityNote: "Chính hãng Kotobukiya · Bản có mặt Bonus nội địa",
      stock: 0,
      preorderSlots: 15,
      preorderBooked: 13,
      isFeatured: false,
      isHot: true,
      categorySlug: "scale-figure",
      brandSlug: "kotobukiya",
      seriesSlug: "genshin-impact",
      images: ["/images/products/scale-mage.jpg"],
      variants: [
        { name: "Bản Thường", skuSuffix: "STD", priceDeltaVnd: 0, stock: 10, isDefault: true },
        { name: "Bản Kotobukiya Shop Bonus", skuSuffix: "KTBB", priceDeltaVnd: 350000, stock: 5, isDefault: false },
      ],
      description:
        "Dòng ARTFX J được giới sưu tầm đánh giá cao nhờ tỉ lệ hài hòa, hiệu ứng ma thuật bay bổng và mức giá cực kỳ dễ tiếp cận. Đợt Pre-order này sắp đóng sổ trong vài ngày tới.",
    },
    {
      slug: "shf-tactical-blade-zero-bandai",
      sku: "BND-SHF-801",
      name: "S.H.Figuarts Tactical Blade Zero (Ver. Anime)",
      subtitle: "Bandai Spirits · Khớp cử động siêu linh hoạt & 4 mặt thay thế",
      saleType: "PRE_ORDER",
      priceVnd: 1890000,
      priceJpy: 9900,
      originalPriceVnd: null,
      depositPercent: 30,
      depositAmountVnd: 570000,
      releaseDate: "06/2027",
      releaseQuarter: "Q2/2027",
      preorderDeadline: daysFromNow(15),
      scale: "1/12",
      heightCm: "15.0 cm",
      material: "PVC & ABS",
      authenticityNote: "Chính hãng Bandai Tamashii Nations Nhật Bản",
      stock: 0,
      preorderSlots: 20,
      preorderBooked: 8,
      isFeatured: false,
      isHot: false,
      categorySlug: "figma-action",
      brandSlug: "bandai-spirits",
      seriesSlug: "chainsaw-man",
      images: ["/images/products/figma-action.jpg"],
      variants: [
        { name: "Bản Tiêu Chuẩn", skuSuffix: "STD", priceDeltaVnd: 0, stock: 20, isDefault: true },
      ],
      description:
        "Thiết kế khớp hông và cổ tay đặc trưng của Tamashii Nations giúp giữ thăng bằng tốt ngay cả khi tạo dáng tấn công khó. Đi kèm hiệu ứng chém gió trong suốt.",
    },
    {
      slug: "nendoroid-doll-akihabara-casual-outfit",
      sku: "GSC-NDL-112",
      name: "Nendoroid Doll Akihabara Street Style (Trang phục vải thật)",
      subtitle: "Good Smile Company · Quần áo may vải thật & chân gắn nam châm",
      saleType: "IN_STOCK",
      priceVnd: 1920000,
      priceJpy: 9800,
      originalPriceVnd: 2050000,
      depositPercent: 30,
      depositAmountVnd: null,
      releaseDate: "Sẵn kho VN",
      releaseQuarter: null,
      preorderDeadline: null,
      scale: "Non-scale",
      heightCm: "14.0 cm",
      material: "PVC/ABS kết hợp trang phục vải Cotton & đế từ tính",
      authenticityNote: "Chính hãng Good Smile Company nguyên seal",
      stock: 5,
      preorderSlots: 0,
      preorderBooked: 0,
      isFeatured: false,
      isHot: false,
      categorySlug: "nendoroid",
      brandSlug: "good-smile-company",
      seriesSlug: "hololive",
      images: ["/images/products/nendoroid-maid.jpg", "/images/products/nendoroid-ninja.jpg"],
      variants: [
        { name: "Fullset Nhân vật + Outfit Vải", skuSuffix: "FULL", priceDeltaVnd: 0, stock: 5, isDefault: true },
      ],
      description:
        "Sự kết hợp giữa đầu Nendoroid dễ thương và thân búp bê khớp cao hơn có thể thay trang phục vải thật. Đế giày gắn nam châm đứng vững trên tấm đế kim loại mà không cần kẹp lưng.",
    },
    {
      slug: "ichiban-kuji-last-one-metallic-thunder",
      sku: "BND-IK-LO99",
      name: "Ichiban Kuji Last One — Thunder Sovereign Metallic Ver.",
      subtitle: "Giải Đặc Biệt Last One duy nhất mỗi thùng · Sơn ánh kim hiếm",
      saleType: "IN_STOCK",
      priceVnd: 2490000,
      priceJpy: 13200,
      originalPriceVnd: null,
      depositPercent: 30,
      depositAmountVnd: null,
      releaseDate: "Sẵn kho VN",
      releaseQuarter: null,
      preorderDeadline: null,
      scale: "Non-scale",
      heightCm: "24.0 cm",
      material: "PVC sơn phủ Metallic Pearl",
      authenticityNote: "Hàng hiếm săn trực tiếp tại Akihabara · Hộp đẹp 99%",
      stock: 2,
      preorderSlots: 0,
      preorderBooked: 0,
      isFeatured: false,
      isHot: true,
      categorySlug: "ichiban-kuji-prize",
      brandSlug: "bandai-spirits",
      seriesSlug: "jujutsu-kaisen",
      images: ["/images/products/prize-shonen.jpg"],
      variants: [
        { name: "Bản Last One Nguyên Seal", skuSuffix: "LAST", priceDeltaVnd: 0, stock: 2, isDefault: true },
      ],
      description:
        "Giải thưởng Last One chỉ dành cho người rút lá thăm cuối cùng tại các cửa hàng tiện lợi Nhật Bản. Phiên bản này sở hữu lớp sơn ánh kim ngọc trai đặc biệt cực kỳ hiếm trên thị trường thứ cấp.",
    },
    {
      slug: "gachapon-mini-akihabara-ramen-cats-box-6",
      sku: "MGH-GC-066",
      name: "MegaHouse Lookup & Mini Gacha Mèo Đêm Tokyo (Set 6 Hộp)",
      subtitle: "Pre-order đợt tháng 3 · Thiết kế đầu xoay ngước nhìn cực cưng",
      saleType: "PRE_ORDER",
      priceVnd: 1150000,
      priceJpy: 5900,
      originalPriceVnd: null,
      depositPercent: 30,
      depositAmountVnd: 350000,
      releaseDate: "03/2027",
      releaseQuarter: "Q1/2027",
      preorderDeadline: daysFromNow(10),
      scale: "Mini",
      heightCm: "7.5 cm",
      material: "PVC sơn nhám cao cấp",
      authenticityNote: "Chính hãng MegaHouse Nhật Bản · Nguyên khay 6 hộp",
      stock: 0,
      preorderSlots: 25,
      preorderBooked: 11,
      isFeatured: false,
      isHot: false,
      categorySlug: "blindbox-gachapon",
      brandSlug: "megahouse",
      seriesSlug: "original-jp",
      images: ["/images/products/blindbox-gacha.jpg"],
      variants: [
        { name: "Nguyên Khay 6 Hộp Đủ Bộ", skuSuffix: "BOX6", priceDeltaVnd: 0, stock: 25, isDefault: true },
      ],
      description:
        "Trọn bộ 6 hộp Gachapon nội địa Nhật chủ đề tiệm Ramen đêm Tokyo, có khớp cổ ngước lên cực kỳ dễ thương khi đặt trên bàn học hoặc kệ màn hình máy tính.",
    },
  ];

  const createdProducts: Record<string, { id: string; defaultVariantId: string | null; name: string; slug: string; priceVnd: number; depositAmountVnd: number | null; depositPercent: number; releaseDate: string | null; image: string }> = {};

  for (const p of productsData) {
    const existing = await prisma.product.findUnique({
      where: { slug: p.slug },
      include: { variants: true },
    });
    if (existing) {
      const defVar = existing.variants.find((v) => v.isDefault) || existing.variants[0];
      createdProducts[p.slug] = {
        id: existing.id,
        defaultVariantId: defVar?.id ?? null,
        name: existing.name,
        slug: existing.slug,
        priceVnd: existing.priceVnd,
        depositAmountVnd: existing.depositAmountVnd,
        depositPercent: existing.depositPercent,
        releaseDate: existing.releaseDate,
        image: p.images[0],
      };
      continue;
    }

    const created = await prisma.product.create({
      data: {
        slug: p.slug,
        sku: p.sku,
        name: p.name,
        subtitle: p.subtitle,
        saleType: p.saleType,
        priceVnd: p.priceVnd,
        priceJpy: p.priceJpy,
        originalPriceVnd: p.originalPriceVnd,
        depositPercent: p.depositPercent,
        depositAmountVnd: p.depositAmountVnd,
        releaseDate: p.releaseDate,
        releaseQuarter: p.releaseQuarter,
        preorderDeadline: p.preorderDeadline,
        scale: p.scale,
        heightCm: p.heightCm,
        material: p.material,
        authenticityNote: p.authenticityNote,
        stock: p.stock,
        preorderSlots: p.preorderSlots,
        preorderBooked: p.preorderBooked,
        isFeatured: p.isFeatured,
        isHot: p.isHot,
        description: p.description,
        categoryId: categories[p.categorySlug],
        brandId: brands[p.brandSlug],
        seriesId: seriesMap[p.seriesSlug],
        images: {
          create: p.images.map((url, idx) => ({
            url,
            alt: p.name,
            sortOrder: idx,
          })),
        },
        variants: {
          create: p.variants.map((v) => ({
            name: v.name,
            skuSuffix: v.skuSuffix,
            priceDeltaVnd: v.priceDeltaVnd,
            stock: v.stock,
            isDefault: v.isDefault,
          })),
        },
      },
      include: { variants: true },
    });

    const defVar = created.variants.find((v) => v.isDefault) || created.variants[0];
    createdProducts[p.slug] = {
      id: created.id,
      defaultVariantId: defVar?.id ?? null,
      name: created.name,
      slug: created.slug,
      priceVnd: created.priceVnd,
      depositAmountVnd: created.depositAmountVnd,
      depositPercent: created.depositPercent,
      releaseDate: created.releaseDate,
      image: p.images[0],
    };
  }

  // 7. Vouchers
  const voucherData = [
    {
      code: "NHOCNEW",
      description: "Giảm 50.000đ cho khách hàng mới (đơn từ 500.000đ)",
      discountType: "FIXED",
      discountValue: 50000,
      minOrderVnd: 500000,
      applicableTo: "ALL",
      usageLimit: 200,
      usedCount: 18,
    },
    {
      code: "PREORDER5",
      description: "Giảm 5% (tối đa 300.000đ) cho mọi đơn hàng Pre-order",
      discountType: "PERCENT",
      discountValue: 5,
      maxDiscountVnd: 300000,
      minOrderVnd: 1000000,
      applicableTo: "PRE_ORDER",
      usageLimit: 100,
      usedCount: 12,
    },
    {
      code: "FREESHIP",
      description: "Hỗ trợ 35.000đ phí vận chuyển chống sốc toàn quốc",
      discountType: "FIXED",
      discountValue: 35000,
      minOrderVnd: 400000,
      applicableTo: "ALL",
      usageLimit: 500,
      usedCount: 44,
    },
    {
      code: "COLLECTOR200",
      description: "Giảm 200.000đ cho đơn sưu tầm từ 3.000.000đ",
      discountType: "FIXED",
      discountValue: 200000,
      minOrderVnd: 3000000,
      applicableTo: "ALL",
      usageLimit: 50,
      usedCount: 7,
    },
  ];

  for (const v of voucherData) {
    await prisma.voucher.upsert({
      where: { code: v.code },
      update: v,
      create: v,
    });
  }

  // 8. Sample Reviews
  const reviewCount = await prisma.review.count();
  if (reviewCount === 0) {
    const p1 = createdProducts["nendoroid-sakura-neko-cafe-ver"];
    const p2 = createdProducts["mgex-wing-seraphim-custom-1-100-bandai"];
    const p3 = createdProducts["cyber-samurai-akane-1-7-scale-alter"];

    await prisma.review.createMany({
      data: [
        {
          productId: p1.id,
          userId: customer.id,
          authorName: "Nguyễn Minh Khôi",
          rating: 5,
          comment: "Shop đóng gói 2 lớp chống sốc siêu kỹ, góc hộp đẹp căng 100% không một vết cấn. Bé Nendoroid ngoài đời xinh xuất sắc!",
          isVerified: true,
        },
        {
          productId: p1.id,
          authorName: "Trần Thảo Vy",
          rating: 5,
          comment: "Giao hàng nhanh, có tem bản quyền chuẩn Good Smile. Phụ kiện ly matcha siêu dễ thương.",
          isVerified: true,
        },
        {
          productId: p2.id,
          userId: customer.id,
          authorName: "Nguyễn Minh Khôi",
          rating: 5,
          comment: "Khung xương mạ vàng MGEX nhìn đã mắt thật sự, giá tốt hơn mấy chỗ khác mà shop tư vấn kìm cắt rất nhiệt tình.",
          isVerified: true,
        },
        {
          productId: p3.id,
          authorName: "Lê Hoàng Nam",
          rating: 5,
          comment: "Đã xuống cọc bản Deluxe 30%, quy trình tạo mã VietQR và theo dõi hành trình cực kỳ rõ ràng yên tâm!",
          isVerified: true,
        },
      ],
    });
  }

  // 9. Sample Orders (for Tracking & Admin Demo)
  const orderCount = await prisma.order.count();
  if (orderCount === 0) {
    const pPre = createdProducts["cyber-samurai-akane-1-7-scale-alter"];
    const pStock = createdProducts["nendoroid-sakura-neko-cafe-ver"];
    const pGunpla = createdProducts["mgex-wing-seraphim-custom-1-100-bandai"];

    await prisma.order.create({
      data: {
        orderCode: "NNN-202612-0001",
        userId: customer.id,
        customerName: customer.name,
        customerPhone: customer.phone || "0912345678",
        customerEmail: customer.email,
        shippingAddress: customer.address || "45 Lê Lợi, Q1, TP. HCM",
        note: "Nhờ shop giữ nguyên hộp carton ngoài nếu có nhé!",
        orderKind: "PRE_ORDER",
        paymentMethod: "VIETQR_DEPOSIT",
        subtotalVnd: 4650000,
        discountVnd: 232500,
        shippingFeeVnd: 0,
        totalVnd: 4417500,
        depositDueVnd: 1400000,
        paidAmountVnd: 1400000,
        remainingVnd: 3017500,
        paymentStatus: "DEPOSIT_PAID",
        status: "ORDERED_IN_JAPAN",
        voucherCode: "PREORDER5",
        items: {
          create: [
            {
              productId: pPre.id,
              variantId: pPre.defaultVariantId,
              productName: pPre.name,
              productSlug: pPre.slug,
              productImage: pPre.image,
              variantName: "Bản Thường (Standard Edition)",
              saleType: "PRE_ORDER",
              paymentOption: "DEPOSIT",
              releaseDate: pPre.releaseDate,
              quantity: 1,
              unitPriceVnd: 4650000,
              depositVnd: 1400000,
              lineTotalVnd: 4650000,
            },
          ],
        },
        statusLogs: {
          create: [
            {
              status: "PENDING_PAYMENT",
              title: "Tạo đơn Pre-order thành công",
              note: "Khách chọn đặt cọc 30% qua VietQR (1.400.000đ)",
              createdAt: new Date(now.getTime() - 5 * 86400000),
            },
            {
              status: "DEPOSIT_PAID",
              title: "Đã xác nhận tiền cọc 1.400.000đ",
              note: "Nhóc Nhặt Nhựa đã nhận cọc chuyển khoản MB Bank",
              createdAt: new Date(now.getTime() - 4 * 86400000),
            },
            {
              status: "ORDERED_IN_JAPAN",
              title: "Đã chốt suất đặt hàng tại Đại lý Nhật Bản",
              note: "Mã lô đặt hàng JP-ALT-8821 · Dự kiến phát hành 07/2027",
              createdAt: new Date(now.getTime() - 2 * 86400000),
            },
          ],
        },
      },
    });

    await prisma.order.create({
      data: {
        orderCode: "NNN-202612-0002",
        userId: customer.id,
        customerName: customer.name,
        customerPhone: customer.phone || "0912345678",
        customerEmail: customer.email,
        shippingAddress: customer.address || "45 Lê Lợi, Q1, TP. HCM",
        orderKind: "IN_STOCK",
        paymentMethod: "VIETQR_FULL",
        subtotalVnd: 1390000,
        discountVnd: 50000,
        shippingFeeVnd: 35000,
        totalVnd: 1375000,
        depositDueVnd: 1375000,
        paidAmountVnd: 1375000,
        remainingVnd: 0,
        paymentStatus: "PAID",
        status: "SHIPPING_DOMESTIC",
        trackingNumber: "GHN88291045VN",
        carrier: "Giao Hàng Nhanh",
        voucherCode: "NHOCNEW",
        items: {
          create: [
            {
              productId: pStock.id,
              variantId: pStock.defaultVariantId,
              productName: pStock.name,
              productSlug: pStock.slug,
              productImage: pStock.image,
              variantName: "Bản Thường Fullbox",
              saleType: "IN_STOCK",
              paymentOption: "FULL",
              releaseDate: "Sẵn kho VN",
              quantity: 1,
              unitPriceVnd: 1390000,
              depositVnd: 1390000,
              lineTotalVnd: 1390000,
            },
          ],
        },
        statusLogs: {
          create: [
            {
              status: "PENDING_PAYMENT",
              title: "Đặt đơn hàng có sẵn",
              note: "Thanh toán đủ 100% qua VietQR",
              createdAt: new Date(now.getTime() - 3 * 86400000),
            },
            {
              status: "FULLY_PAID",
              title: "Đã nhận đủ 1.375.000đ",
              note: "Đơn chuyển sang bộ phận đóng gói chống sốc",
              createdAt: new Date(now.getTime() - 2.5 * 86400000),
            },
            {
              status: "SHIPPING_DOMESTIC",
              title: "Đã bàn giao Giao Hàng Nhanh",
              note: "Mã vận đơn GHN88291045VN · Bọc 2 lớp xốp nổ + thùng carton cứng",
              createdAt: new Date(now.getTime() - 1 * 86400000),
            },
          ],
        },
      },
    });

    await prisma.order.create({
      data: {
        orderCode: "NNN-202612-0003",
        customerName: "Phạm Quốc Bảo",
        customerPhone: "0987654321",
        customerEmail: "quocbao@example.com",
        shippingAddress: "210 Cầu Giấy, Hà Nội",
        orderKind: "IN_STOCK",
        paymentMethod: "VIETQR_FULL",
        subtotalVnd: 3850000,
        discountVnd: 200000,
        shippingFeeVnd: 0,
        totalVnd: 3650000,
        depositDueVnd: 3650000,
        paidAmountVnd: 0,
        remainingVnd: 3650000,
        paymentStatus: "UNPAID",
        status: "PENDING_PAYMENT",
        voucherCode: "COLLECTOR200",
        items: {
          create: [
            {
              productId: pGunpla.id,
              variantId: pGunpla.defaultVariantId,
              productName: pGunpla.name,
              productSlug: pGunpla.slug,
              productImage: pGunpla.image,
              variantName: "Hộp tiêu chuẩn + Action Base",
              saleType: "IN_STOCK",
              paymentOption: "FULL",
              releaseDate: "Sẵn kho VN",
              quantity: 1,
              unitPriceVnd: 3850000,
              depositVnd: 3850000,
              lineTotalVnd: 3850000,
            },
          ],
        },
        statusLogs: {
          create: [
            {
              status: "PENDING_PAYMENT",
              title: "Đơn hàng vừa được tạo",
              note: "Đang chờ khách chuyển khoản VietQR",
            },
          ],
        },
      },
    });
  }

  // 10. Sample Proxy Order Requests (Order hộ link Nhật)
  const proxyCount = await prisma.proxyOrderRequest.count();
  if (proxyCount === 0) {
    await prisma.proxyOrderRequest.createMany({
      data: [
        {
          requestCode: "PRX-202612-01",
          userId: customer.id,
          customerName: customer.name,
          customerPhone: customer.phone || "0912345678",
          customerEmail: customer.email,
          sourceSite: "MERCARI",
          productUrl: "https://jp.mercari.com/item/m84920194812",
          itemName: "Nendoroid Gojo Satoru High School Ver. (Like New 2nd)",
          priceJpy: 6800,
          domesticShipJpy: 0,
          estimatedWeightKg: 0.45,
          quantity: 1,
          exchangeRate: 175,
          serviceFeePercent: 5,
          estimatedTotalVnd: 1349000,
          quotedTotalVnd: 1320000,
          depositRequiredVnd: 660000,
          status: "QUOTED",
          customerNote: "Nhờ shop kiểm tra kỹ xem còn đủ hộp và không gãy khớp cổ giúp mình.",
          adminNote: "Đã check seller uy tín 4.9★, freeship nội địa Nhật. Shop chốt báo giá 1.320.000đ (cọc 50%).",
        },
        {
          requestCode: "PRX-202612-02",
          customerName: "Lê Minh Anh",
          customerPhone: "0933221100",
          customerEmail: "minhanh@example.com",
          sourceSite: "AMIAMI",
          productUrl: "https://www.amiami.com/eng/detail/?gcode=FIGURE-178820",
          itemName: "Alter Azur Lane St. Louis 1/7 Scale (Pre-owned A/B)",
          priceJpy: 21500,
          domesticShipJpy: 630,
          estimatedWeightKg: 1.4,
          quantity: 1,
          exchangeRate: 175,
          serviceFeePercent: 5,
          estimatedTotalVnd: 4374000,
          status: "SUBMITTED",
          customerNote: "Hàng Pre-owned hạng A/B trên AmiAmi, nhờ shop báo giá nhanh kẻo bay ạ!",
        },
      ],
    });
  }

  // 11. Sample Wishlist
  const wishlistCount = await prisma.wishlistItem.count();
  if (wishlistCount === 0) {
    await prisma.wishlistItem.createMany({
      data: [
        { userId: customer.id, productId: createdProducts["frieren-astral-grimoire-1-7-scale-gsc"].id },
        { userId: customer.id, productId: createdProducts["crimson-dragon-shrine-guardian-1-6-diorama"].id },
      ],
    });
  }

  console.log(`Seed complete! Admin: ${admin.email}, Customer: ${customer.email}`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
