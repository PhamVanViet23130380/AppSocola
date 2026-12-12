import { websiteImages } from "../../constants/websiteImages";
export const collectionCategories = [
  { id: "all", label: "Tất cả bộ sưu tập" },
  { id: "valentine", label: "Valentine" },
  { id: "birthday", label: "Sinh nhật" },
  { id: "anniversary", label: "Kỷ niệm" },
  { id: "holiday", label: "Lễ hội" },
  { id: "corporate", label: "Doanh nghiệp" }
];

export const collections = [
  {
    id: "valentine",
    productId: 11,
    category: "Valentine",
    eyebrow: "TÌNH YÊU NGỌT NGÀO",
    name: "Bộ sưu tập Valentine",
    tagline: "Trao lời yêu bằng socola",
    description: "Hộp socola kết hợp những vị ngọt dịu và đậm đà, phù hợp cho một lời tỏ tình, dịp hẹn hò hoặc một bất ngờ nhỏ dành cho người thương.",
    fromPrice: 690000,
    image: websiteImages.collectionValentine,
    imageAlt: "Hộp quà socola valentine được trình bày sang trọng",
    tags: ["Socola nhân dâu", "Socola đen 70%", "Thiệp lời nhắn"],
    details: ["Hộp quà phong cách lãng mạn", "Có thể chọn lời nhắn tặng kèm", "Gợi ý dành cho người thương"]
  },
  {
    id: "birthday",
    productId: 10,
    category: "Sinh nhật",
    eyebrow: "MỪNG TUỔI MỚI",
    name: "Bộ sưu tập Sinh nhật",
    tagline: "Hộp quà cho ngày đáng nhớ",
    description: "Sắc màu vui tươi và những viên socola đa dạng hương vị giúp bữa tiệc sinh nhật thêm trọn vẹn, dù là dành cho bạn bè, người thân hay đồng nghiệp.",
    fromPrice: 390000,
    image: websiteImages.collectionBirthday,
    imageAlt: "Hộp quà socola sinh nhật được trình bày sang trọng",
    tags: ["Socola vị hạt", "Socola caramel", "Thiệp chúc mừng"],
    details: ["Nhiều hương vị dễ lựa chọn", "Gợi ý cho bạn bè và gia đình", "Phù hợp làm quà sinh nhật"]
  },
  {
    id: "anniversary",
    productId: 12,
    category: "Kỷ niệm",
    eyebrow: "DẤU ẤN THỜI GIAN",
    name: "Bộ sưu tập Kỷ niệm",
    tagline: "Lưu giữ khoảnh khắc bên nhau",
    description: "Những hộp quà thanh lịch dành cho ngày kỷ niệm, lời cảm ơn hoặc một cột mốc đáng nhớ. Chọn món quà phù hợp với câu chuyện của riêng bạn.",
    fromPrice: 850000,
    image: websiteImages.collectionAnniversary,
    imageAlt: "Hộp quà socola kỷ niệm được trình bày sang trọng",
    tags: ["Socola đen nguyên chất", "Socola nhân hạt", "Thiệp kỷ niệm"],
    details: ["Phong cách quà tặng tinh tế", "Dành cho những dịp đặc biệt", "Có thể trao đổi để chọn hộp phù hợp"]
  },
  {
    id: "holiday",
    productId: 11,
    category: "Lễ hội",
    eyebrow: "MÙA LỄ ẤM ÁP",
    name: "Bộ sưu tập Lễ hội",
    tagline: "Gửi gắm chút ấm áp",
    description: "Từ Giáng sinh đến những buổi sum họp cuối năm, một hộp socola chỉn chu sẽ là lời chúc ngọt ngào để chia sẻ cùng gia đình và bạn bè.",
    fromPrice: 520000,
    image: websiteImages.collectionHoliday,
    imageAlt: "Hộp quà socola lễ hội được trình bày sang trọng",
    tags: ["Socola quế", "Socola sữa", "Hộp quà theo chủ đề"],
    details: ["Phong cách theo mùa lễ hội", "Gợi ý cho gia đình và bạn bè", "Phù hợp làm quà gặp mặt"]
  },
  {
    id: "corporate",
    productId: 12,
    category: "Doanh nghiệp",
    eyebrow: "QUÀ TẶNG TRI ÂN",
    name: "Bộ sưu tập Doanh nghiệp",
    tagline: "Món quà thay lời cảm ơn",
    description: "Lựa chọn hộp quà phù hợp dành cho khách hàng, đối tác và đội ngũ. Có thể liên hệ để trao đổi về số lượng, ngân sách và thông điệp tặng quà.",
    fromPrice: 1250000,
    image: websiteImages.collectionCorporate,
    imageAlt: "Hộp quà socola doanh nghiệp được trình bày sang trọng",
    tags: ["Socola tuyển chọn", "Bao bì trang nhã", "Thiệp chúc tùy chọn"],
    details: ["Phù hợp tặng đối tác và khách hàng", "Trao đổi về số lượng đặt hàng", "Tùy chọn lời chúc theo nhu cầu"]
  }
];
