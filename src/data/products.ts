type ProductCategory = "dark" | "milk" | "nuts" | "gift"

export const productCategories: { id: ProductCategory | "all"; name: string }[] = [
  { id: "all", name: "Tất cả" },
  { id: "dark", name: "Socola đen" },
  { id: "milk", name: "Socola sữa" },
  { id: "nuts", name: "Socola hạt" },
  { id: "gift", name: "Hộp quà socola" },
]

export interface Product {
  id: number
  slug: string
  name: string
  price: number
  stock: number
  discountPercent?: number
  category: ProductCategory
  cocoaPercent: number | null
  weightGrams: number
  image: string
  description: string
  createdAt?: string;
}

export const products: Product[] = [
  {
    id: 1,
    stock: 50,
    slug: "socola-den-70",
    name: "Socola đen 70%",
    price: 145000,
    discountPercent: 20,
    category: "dark",
    cocoaPercent: 70,
    weightGrams: 80,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739109/chocoluxe/products/socola-den-70.jpg",
    description: `GIỚI THIỆU
Socola đen 70% mang đến vị cacao đậm cùng độ ngọt nhẹ, phù hợp với người yêu thích socola đen nhưng vẫn muốn sự cân bằng giữa ngọt và đắng. Thanh socola 80g thuận tiện để thưởng thức từng chút hoặc chia sẻ cùng người thân.

HƯƠNG VỊ
Vị đắng đặc trưng của cacao xuất hiện trước, tiếp nối bằng vị ngọt nhẹ. Hương vị tập trung vào cacao, phù hợp với người muốn thưởng thức vị socola đen nguyên bản.

GỢI Ý THƯỞNG THỨC
Bẻ thành từng miếng nhỏ và để socola tan chậm trong miệng. Có thể dùng cùng cà phê hoặc trà tùy sở thích.

BẢO QUẢN
Giữ nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nguồn nhiệt. Sau khi mở, bọc kín phần còn lại và tránh để gần thực phẩm có mùi mạnh. Tham khảo hướng dẫn cụ thể trên bao bì.`
  },
  {
    id: 2,
    stock: 30,
    slug: "socola-den-85",
    name: "Socola đen 85%",
    price: 165000,
    discountPercent: 20,
    category: "dark",
    cocoaPercent: 85,
    weightGrams: 80,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739112/chocoluxe/products/socola-den-85.jpg",
    description: `GIỚI THIỆU
Socola đen 85% dành cho người yêu thích vị cacao đậm và độ đắng rõ nét. Với tỷ lệ cacao cao, sản phẩm mang đến trải nghiệm mạnh hơn so với dòng socola đen 70%, phù hợp để thưởng thức chậm từng miếng nhỏ.

HƯƠNG VỊ
Vị cacao nổi bật, độ ngọt nhẹ và hậu vị đắng kéo dài. Đây là lựa chọn dành cho người đã quen với socola đen và muốn khám phá hương vị đậm hơn.

GỢI Ý THƯỞNG THỨC
Bắt đầu bằng một miếng nhỏ để cảm nhận hương vị. Có thể dùng cùng trà hoặc cà phê, điều chỉnh cách kết hợp theo khẩu vị cá nhân.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng và nguồn nhiệt. Bọc kín sau khi mở, tránh tiếp xúc với độ ẩm và thực phẩm có mùi mạnh. Tham khảo hướng dẫn cụ thể trên bao bì.`
  },
  {
    id: 3,
    stock: 20,
    slug: "socola-den-cam",
    name: "Socola đen vị cam",
    price: 155000,
    discountPercent: 20,
    category: "dark",
    cocoaPercent: 68,
    weightGrams: 80,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739113/chocoluxe/products/socola-den-cam.jpg",
    description: `GIỚI THIỆU
Socola đen vị cam kết hợp vị cacao đậm với hương cam nhẹ, tạo nên lựa chọn mới mẻ bên cạnh socola đen truyền thống. Thanh socola 80g phù hợp để thưởng thức cá nhân hoặc làm một món quà nhỏ.

HƯƠNG VỊ
Vị đắng nhẹ của socola đen hòa cùng hương cam thanh, mang đến cảm giác vừa đậm vừa tươi mới. Hương cam góp phần tạo điểm nhấn cho hậu vị cacao.

GỢI Ý THƯỞNG THỨC
Thưởng thức từng miếng nhỏ để cảm nhận sự kết hợp giữa cacao và cam. Có thể dùng cùng trà trong những buổi nghỉ ngơi hoặc trò chuyện.

BẢO QUẢN
Giữ sản phẩm trong bao bì kín ở nơi khô ráo, thoáng mát. Tránh ánh nắng trực tiếp, nguồn nhiệt và thực phẩm có mùi mạnh để giữ hương vị. Tham khảo hướng dẫn cụ thể trên bao bì.`
  },
  {
    id: 4,
    stock: 40,
    slug: "socola-sua-truyen-thong",
    name: "Socola sữa truyền thống",
    price: 125000,
    discountPercent: 20,
    category: "milk",
    cocoaPercent: 40,
    weightGrams: 80,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739114/chocoluxe/products/socola-sua-truyen-thong.jpg",
    description: `GIỚI THIỆU
Socola sữa truyền thống mang đến sự kết hợp quen thuộc giữa vị cacao và hương sữa. Sản phẩm phù hợp với người thích socola có vị ngọt dễ thưởng thức, nhẹ nhàng hơn so với các dòng socola đen.

HƯƠNG VỊ
Hương sữa nổi bật đi cùng vị cacao nhẹ và độ ngọt vừa. Cảm giác mềm mịn tạo nên trải nghiệm gần gũi, phù hợp cho những lúc muốn thưởng thức một chút ngọt ngào.

GỢI Ý THƯỞNG THỨC
Dùng trực tiếp từng miếng nhỏ hoặc kết hợp cùng bánh quy và đồ uống yêu thích. Thanh 80g cũng thuận tiện để chia sẻ.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh nguồn nhiệt và ánh nắng trực tiếp. Sau khi mở, bọc kín phần chưa dùng và tránh để gần thực phẩm có mùi mạnh. Tham khảo hướng dẫn cụ thể trên bao bì.`
  },
  {
    id: 5,
    stock: 25,
    slug: "socola-sua-vanilla",
    name: "Socola sữa vanilla",
    price: 135000,
    discountPercent: 20,
    category: "milk",
    cocoaPercent: 38,
    weightGrams: 80,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739114/chocoluxe/products/socola-sua-vanilla.jpg",
    description: `GIỚI THIỆU
Socola sữa vanilla kết hợp vị socola sữa ngọt dịu với hương vanilla nhẹ nhàng. Đây là lựa chọn dành cho người thích hương vị mềm mại và muốn một chút khác biệt so với socola sữa truyền thống.

HƯƠNG VỊ
Vị sữa hòa quyện cùng cacao nhẹ, điểm thêm hương vanilla dịu. Tổng thể thiên về sự ngọt ngào, dễ thưởng thức và không quá đậm vị cacao.

GỢI Ý THƯỞNG THỨC
Thưởng thức trực tiếp hoặc dùng cùng bánh quy, trà và các món tráng miệng tùy sở thích. Bẻ từng miếng nhỏ để cảm nhận rõ hương vanilla.

BẢO QUẢN
Giữ nơi khô ráo, thoáng mát, tránh ánh nắng và nguồn nhiệt. Bọc kín sau khi mở để hạn chế tiếp xúc với độ ẩm và mùi từ thực phẩm khác. Tham khảo hướng dẫn cụ thể trên bao bì.`
  },
  {
    id: 6,
    stock: 0,
    slug: "socola-trang",
    name: "Socola trắng",
    price: 130000,
    category: "milk",
    cocoaPercent: null,
    weightGrams: 80,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739115/chocoluxe/products/socola-trang.jpg",
    description: `GIỚI THIỆU
Socola trắng mang đến hương sữa ngọt dịu và cảm giác mềm mịn khi thưởng thức. Sản phẩm phù hợp với người thích vị ngọt, muốn tìm một lựa chọn khác bên cạnh socola đen và socola sữa.

HƯƠNG VỊ
Hương sữa nổi bật, vị ngọt rõ và không có vị đắng đặc trưng như socola đen. Hương vị nhẹ nhàng phù hợp để kết hợp cùng những món ăn có vị chua hoặc ít ngọt.

GỢI Ý THƯỞNG THỨC
Dùng từng miếng nhỏ hoặc kết hợp với trái cây theo sở thích. Có thể dùng làm điểm nhấn cho các món tráng miệng.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nguồn nhiệt. Sau khi mở, bọc kín và tránh để gần thực phẩm có mùi mạnh. Tham khảo hướng dẫn cụ thể trên bao bì.`
  },
  {
    id: 7,
    stock: 35,
    slug: "socola-hanh-nhan",
    name: "Socola hạnh nhân",
    price: 175000,
    category: "nuts",
    cocoaPercent: 55,
    weightGrams: 100,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739116/chocoluxe/products/socola-hanh-nhan.jpg",
    description: `GIỚI THIỆU
Socola hạnh nhân kết hợp vị cacao với hạnh nhân giòn, mang đến trải nghiệm có cả độ mềm của socola và độ giòn của hạt. Sản phẩm phù hợp với người thích socola kết hợp các loại hạt.

HƯƠNG VỊ
Vị cacao đậm vừa, độ ngọt cân bằng và hương hạnh nhân đặc trưng. Những miếng hạt giòn tạo điểm nhấn khi thưởng thức.

GỢI Ý THƯỞNG THỨC
Dùng trực tiếp để cảm nhận kết cấu socola và hạt. Có thể chia thành phần nhỏ để thưởng thức cùng trà hoặc cà phê.

BẢO QUẢN
Giữ nơi khô ráo, thoáng mát, tránh ánh nắng và nguồn nhiệt. Đóng kín sau khi mở để hạn chế tiếp xúc với độ ẩm, giúp giữ chất lượng socola và độ giòn của hạt. Tham khảo hướng dẫn cụ thể trên bao bì.`
  },
  {
    id: 8,
    stock: 18,
    slug: "socola-hat-dieu",
    name: "Socola hạt điều",
    price: 170000,
    category: "nuts",
    cocoaPercent: 50,
    weightGrams: 100,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739117/chocoluxe/products/socola-hat-dieu.jpg",
    description: `GIỚI THIỆU
Socola hạt điều mang đến sự kết hợp giữa vị socola và hạt điều rang thơm. Sản phẩm phù hợp với người yêu thích vị bùi của hạt cùng chút ngọt ngào từ socola.

HƯƠNG VỊ
Vị cacao vừa phải hòa cùng hương hạt điều rang. Độ bùi và giòn của hạt tạo sự khác biệt so với những thanh socola không có hạt.

GỢI Ý THƯỞNG THỨC
Thưởng thức trực tiếp từng miếng nhỏ hoặc dùng trong những buổi trò chuyện cùng bạn bè. Có thể kết hợp với đồ uống ít ngọt tùy khẩu vị.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nguồn nhiệt. Bọc kín phần còn lại sau khi mở để hạn chế độ ẩm và mùi từ thực phẩm khác. Tham khảo hướng dẫn cụ thể trên bao bì.`
  },
  {
    id: 9,
    stock: 5,
    slug: "socola-hat-phu-de",
    name: "Socola hạt phỉ",
    price: 185000,
    category: "nuts",
    cocoaPercent: 52,
    weightGrams: 100,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739118/chocoluxe/products/socola-hat-phu-de.jpg",
    description: `GIỚI THIỆU
Socola hạt phỉ kết hợp vị cacao với hương hạt phỉ đặc trưng. Đây là lựa chọn dành cho người yêu thích socola có hương hạt và muốn trải nghiệm khác với hạnh nhân hoặc hạt điều.

HƯƠNG VỊ
Vị cacao đậm vừa hòa cùng vị bùi, béo của hạt phỉ. Hương hạt tạo điểm nhấn cho từng miếng socola và để lại hậu vị thơm nhẹ.

GỢI Ý THƯỞNG THỨC
Thưởng thức chậm từng miếng để cảm nhận hương hạt phỉ. Có thể dùng cùng cà phê hoặc trà theo sở thích.

BẢO QUẢN
Giữ sản phẩm ở nơi khô ráo, thoáng mát, tránh ánh nắng và nguồn nhiệt. Sau khi mở, bọc kín phần chưa dùng và tránh để gần thực phẩm có mùi mạnh. Tham khảo hướng dẫn cụ thể trên bao bì.`
  },
  {
    id: 10,
    stock: 24,
    slug: "hop-qua-6-vien",
    name: "Hộp socola 6 viên",
    price: 220000,
    category: "gift",
    cocoaPercent: null,
    weightGrams: 120,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739119/chocoluxe/products/hop-qua-6-vien.jpg",
    description: `GIỚI THIỆU
Hộp socola 6 viên là lựa chọn quà tặng nhỏ gọn, phù hợp để gửi lời cảm ơn hoặc tạo một bất ngờ ngọt ngào. Với tổng khối lượng 120g, hộp quà cũng thích hợp để thưởng thức và chia sẻ.

HƯƠNG VỊ
Hộp kết hợp nhiều hương vị socola, mang đến sự thay đổi khi thưởng thức từng viên. Thành phần và hương vị cụ thể cần được đối chiếu với thông tin của từng loại trong hộp.

GỢI Ý THƯỞNG THỨC
Thưởng thức từng viên để cảm nhận sự khác nhau giữa các hương vị. Có thể kết hợp với trà trong những buổi gặp gỡ hoặc dùng làm quà tặng.

BẢO QUẢN
Giữ hộp ở nơi khô ráo, thoáng mát, tránh ánh nắng và nguồn nhiệt. Đóng kín sau khi mở, hạn chế tiếp xúc với độ ẩm và mùi từ thực phẩm khác. Tham khảo hướng dẫn cụ thể trên bao bì.`
  },
  {
    id: 11,
    stock: 16,
    slug: "hop-qua-12-vien",
    name: "Hộp socola 12 viên",
    price: 350000,
    category: "gift",
    cocoaPercent: null,
    weightGrams: 240,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739119/chocoluxe/products/hop-qua-12-vien.jpg",
    description: `GIỚI THIỆU
Hộp socola 12 viên mang đến lựa chọn quà tặng để chia sẻ cùng người thân, bạn bè hoặc đồng nghiệp. Tổng khối lượng 240g phù hợp cho những buổi gặp gỡ và các dịp muốn gửi trao một món quà ngọt ngào.

HƯƠNG VỊ
Nhiều hương vị socola được kết hợp trong cùng một hộp, tạo sự đa dạng khi thưởng thức. Thông tin cụ thể về từng viên cần được đối chiếu với danh sách sản phẩm trong hộp.

GỢI Ý THƯỞNG THỨC
Chia sẻ cùng mọi người hoặc thưởng thức lần lượt từng loại theo sở thích. Dùng cùng trà hay cà phê để tạo thêm lựa chọn kết hợp.

BẢO QUẢN
Để hộp ở nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nguồn nhiệt. Đóng kín phần chưa dùng, tránh độ ẩm và thực phẩm có mùi mạnh. Tham khảo hướng dẫn cụ thể trên bao bì.`
  },
  {
    id: 12,
    stock: 10,
    slug: "hop-socola-mix",
    name: "Hộp socola tổng hợp",
    price: 295000,
    category: "gift",
    cocoaPercent: null,
    weightGrams: 180,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739120/chocoluxe/products/hop-socola-mix.jpg",
    description: `GIỚI THIỆU
Hộp socola tổng hợp dành cho người muốn khám phá nhiều hương vị trong cùng một lựa chọn. Hộp 180g phù hợp để thưởng thức chung hoặc làm quà cho người yêu thích sự đa dạng.

HƯƠNG VỊ
Sự kết hợp nhiều loại socola mang đến trải nghiệm thay đổi theo từng phần thưởng thức. Thành phần, tỷ lệ cacao và hương vị cụ thể phụ thuộc vào từng loại được lựa chọn trong hộp.

GỢI Ý THƯỞNG THỨC
Thưởng thức lần lượt từng loại để tìm ra hương vị yêu thích hoặc chia sẻ cùng bạn bè. Có thể dùng kèm trà, cà phê theo khẩu vị cá nhân.

BẢO QUẢN
Giữ nơi khô ráo, thoáng mát, tránh nguồn nhiệt và ánh nắng trực tiếp. Sau khi mở, đóng kín phần còn lại và tránh để gần thực phẩm có mùi mạnh. Tham khảo hướng dẫn cụ thể trên bao bì.`
  },
  {
    id: 13,
    stock: 30,
    slug: "socola-den-60",
    name: "Socola đen 60%",
    price: 139000,
    category: "dark",
    cocoaPercent: 60,
    weightGrams: 80,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739121/chocoluxe/products/socola-den-60.jpg",
    description: `GIỚI THIỆU
Thanh socola 60% cacao có vị đắng nhẹ, hậu ngọt vừa phải, phù hợp người mới làm quen với socola đen.

HƯƠNG VỊ
Vị cacao rõ nhưng dễ thưởng thức, ít đắng hơn loại 70% và 85%.

GỢI Ý THƯỞNG THỨC
Thưởng thức với trà đen hoặc cà phê sữa để cân bằng hương vị.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nơi có nhiệt độ cao. Bọc kín sau khi mở và tham khảo hướng dẫn bảo quản trên bao bì.`
  },
  {
    id: 14,
    stock: 12,
    slug: "socola-den-mam-xoi",
    name: "Socola đen vị mâm xôi",
    price: 159000,
    discountPercent: 10,
    category: "dark",
    cocoaPercent: 68,
    weightGrams: 85,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739122/chocoluxe/products/socola-den-mam-xoi.jpg",
    description: `GIỚI THIỆU
Sự kết hợp giữa socola đen và hương quả mâm xôi tạo nét chua thanh thú vị.

HƯƠNG VỊ
Vị cacao đậm nhẹ kết hợp hương trái cây tươi, mang lại hậu vị cân bằng.

GỢI Ý THƯỞNG THỨC
Dùng trực tiếp từng miếng hoặc thưởng thức cùng trà trái cây.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nơi có nhiệt độ cao. Bọc kín sau khi mở và tham khảo hướng dẫn bảo quản trên bao bì.`
  },
  {
    id: 15,
    stock: 22,
    slug: "socola-den-75",
    name: "Socola đen 75%",
    price: 159000,
    category: "dark",
    cocoaPercent: 75,
    weightGrams: 80,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739122/chocoluxe/products/socola-den-75.jpg",
    description: `GIỚI THIỆU
Thanh socola đen 75% dành cho người thích cacao đậm nhưng chưa muốn vị đắng mạnh như dòng 85%.

HƯƠNG VỊ
Đậm cacao, ngọt ít, hậu vị đắng nhẹ kéo dài.

GỢI Ý THƯỞNG THỨC
Thích hợp dùng cùng cà phê đen hoặc nhâm nhi sau bữa ăn.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nơi có nhiệt độ cao. Bọc kín sau khi mở và tham khảo hướng dẫn bảo quản trên bao bì.`
  },
  {
    id: 16,
    stock: 18,
    slug: "socola-den-ca-phe",
    name: "Socola đen vị cà phê",
    price: 169000,
    category: "dark",
    cocoaPercent: 72,
    weightGrams: 85,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739123/chocoluxe/products/socola-den-ca-phe.jpg",
    description: `GIỚI THIỆU
Socola đen kết hợp hương cà phê rang, tạo trải nghiệm dành cho người thích vị đậm.

HƯƠNG VỊ
Cacao và cà phê hòa quyện với hậu vị rang thơm, độ ngọt vừa.

GỢI Ý THƯỞNG THỨC
Dùng với cà phê sữa hoặc trà ấm, chia nhỏ từng miếng.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nơi có nhiệt độ cao. Bọc kín sau khi mở và tham khảo hướng dẫn bảo quản trên bao bì.`
  },
  {
    id: 17,
    stock: 4,
    slug: "socola-sua-dau-tay",
    name: "Socola sữa dâu tây",
    price: 149000,
    category: "milk",
    cocoaPercent: 40,
    weightGrams: 85,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739124/chocoluxe/products/socola-sua-dau-tay.jpg",
    description: `GIỚI THIỆU
Socola sữa kết hợp vị dâu tây, mang cảm giác ngọt dịu và hương trái cây nhẹ nhàng.

HƯƠNG VỊ
Hương sữa béo nhẹ, điểm nhấn chua ngọt từ dâu tây.

GỢI Ý THƯỞNG THỨC
Thưởng thức trực tiếp hoặc dùng cùng sữa lạnh.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nơi có nhiệt độ cao. Bọc kín sau khi mở và tham khảo hướng dẫn bảo quản trên bao bì.`
  },
  {
    id: 18,
    stock: 20,
    slug: "socola-sua-caramel",
    name: "Socola sữa caramel",
    price: 159000,
    discountPercent: 15,
    category: "milk",
    cocoaPercent: 38,
    weightGrams: 90,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739125/chocoluxe/products/socola-sua-caramel.jpg",
    description: `GIỚI THIỆU
Socola sữa caramel dành cho người yêu thích vị ngọt đậm đà và lớp nhân mềm.

HƯƠNG VỊ
Vị sữa ngọt kết hợp caramel thơm, hậu vị béo nhẹ.

GỢI Ý THƯỞNG THỨC
Dùng với trà không đường hoặc cà phê để cân bằng vị ngọt.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nơi có nhiệt độ cao. Bọc kín sau khi mở và tham khảo hướng dẫn bảo quản trên bao bì.`
  },
  {
    id: 19,
    stock: 15,
    slug: "socola-sua-banh-quy",
    name: "Socola sữa bánh quy",
    price: 145000,
    category: "milk",
    cocoaPercent: 36,
    weightGrams: 95,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739126/chocoluxe/products/socola-sua-banh-quy.jpg",
    description: `GIỚI THIỆU
Socola sữa kết hợp lớp bánh quy giòn, tạo sự tương phản thú vị giữa mềm và giòn.

HƯƠNG VỊ
Vị socola ngọt dịu đi cùng bánh quy thơm và kết cấu giòn.

GỢI Ý THƯỞNG THỨC
Dùng như bữa ăn nhẹ hoặc chia cùng bạn bè.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nơi có nhiệt độ cao. Bọc kín sau khi mở và tham khảo hướng dẫn bảo quản trên bao bì.`
  },
  {
    id: 20,
    stock: 12,
    slug: "socola-sua-dua",
    name: "Socola sữa dừa",
    price: 155000,
    category: "milk",
    cocoaPercent: 40,
    weightGrams: 85,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739126/chocoluxe/products/socola-sua-dua.jpg",
    description: `GIỚI THIỆU
Socola sữa kết hợp hương dừa thơm, mang phong cách nhiệt đới nhẹ nhàng.

HƯƠNG VỊ
Cacao sữa dịu hòa cùng vị bùi của dừa.

GỢI Ý THƯỞNG THỨC
Thưởng thức trực tiếp hoặc kết hợp cùng trái cây tươi.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nơi có nhiệt độ cao. Bọc kín sau khi mở và tham khảo hướng dẫn bảo quản trên bao bì.`
  },
  {
    id: 21,
    stock: 8,
    slug: "socola-hat-de-cuoi",
    name: "Socola hạt dẻ cười",
    price: 199000,
    discountPercent: 10,
    category: "nuts",
    cocoaPercent: 55,
    weightGrams: 100,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739127/chocoluxe/products/socola-hat-de-cuoi.jpg",
    description: `GIỚI THIỆU
Socola kết hợp hạt dẻ cười, dành cho người thích hương hạt bùi và độ giòn.

HƯƠNG VỊ
Vị cacao vừa phải, hạt dẻ cười tạo hậu vị bùi và thơm.

GỢI Ý THƯỞNG THỨC
Bẻ nhỏ để cảm nhận cả lớp socola và phần hạt.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nơi có nhiệt độ cao. Bọc kín sau khi mở và tham khảo hướng dẫn bảo quản trên bao bì.`
  },
  {
    id: 22,
    stock: 20,
    slug: "socola-dau-phong",
    name: "Socola đậu phộng",
    price: 165000,
    category: "nuts",
    cocoaPercent: 48,
    weightGrams: 100,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739128/chocoluxe/products/socola-dau-phong.jpg",
    description: `GIỚI THIỆU
Socola kết hợp lớp đậu phộng giòn và nhân kẹo mềm, phù hợp người thích vị béo bùi.

HƯƠNG VỊ
Ngọt vừa, hạt đậu phộng giòn cùng hương socola dễ thưởng thức.

GỢI Ý THƯỞNG THỨC
Dùng cùng trà hoặc cà phê ít đường.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nơi có nhiệt độ cao. Bọc kín sau khi mở và tham khảo hướng dẫn bảo quản trên bao bì.`
  },
  {
    id: 23,
    stock: 3,
    slug: "socola-hat-tong-hop",
    name: "Socola hạt tổng hợp",
    price: 195000,
    category: "nuts",
    cocoaPercent: 58,
    weightGrams: 110,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739129/chocoluxe/products/socola-hat-tong-hop.jpg",
    description: `GIỚI THIỆU
Thanh socola kết hợp nhiều loại hạt, giúp mỗi miếng có kết cấu và hương vị đa dạng.

HƯƠNG VỊ
Hương cacao đậm vừa hòa cùng vị bùi, giòn của hỗn hợp hạt.

GỢI Ý THƯỞNG THỨC
Thưởng thức riêng hoặc chia nhỏ dùng chung với bạn bè.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nơi có nhiệt độ cao. Bọc kín sau khi mở và tham khảo hướng dẫn bảo quản trên bao bì.`
  },
  {
    id: 24,
    stock: 0,
    slug: "socola-hat-nam-viet-quat",
    name: "Socola hạt và nam việt quất",
    price: 209000,
    category: "nuts",
    cocoaPercent: 54,
    weightGrams: 110,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739130/chocoluxe/products/socola-hat-nam-viet-quat.jpg",
    description: `GIỚI THIỆU
Socola kết hợp các loại hạt và quả nam việt quất khô, mang nét chua ngọt khác biệt.

HƯƠNG VỊ
Vị hạt bùi giòn hòa cùng chút chua nhẹ của trái cây sấy.

GỢI Ý THƯỞNG THỨC
Dùng với trà xanh để cảm nhận rõ các lớp vị.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nơi có nhiệt độ cao. Bọc kín sau khi mở và tham khảo hướng dẫn bảo quản trên bao bì.`
  },
  {
    id: 25,
    stock: 15,
    slug: "hop-socola-trai-tim",
    name: "Hộp socola trái tim",
    price: 399000,
    category: "gift",
    cocoaPercent: null,
    weightGrams: 240,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739131/chocoluxe/products/hop-socola-trai-tim.jpg",
    description: `GIỚI THIỆU
Hộp socola hình trái tim thích hợp làm quà tặng cho những dịp đặc biệt.

HƯƠNG VỊ
Tập hợp nhiều viên socola có hình dáng và hương vị phong phú.

GỢI Ý THƯỞNG THỨC
Tặng người thân hoặc cùng thưởng thức trong dịp kỷ niệm.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nơi có nhiệt độ cao. Bọc kín sau khi mở và tham khảo hướng dẫn bảo quản trên bao bì.`
  },
  {
    id: 26,
    stock: 10,
    slug: "hop-socola-truffle-8-vien",
    name: "Hộp socola truffle 8 viên",
    price: 329000,
    discountPercent: 12,
    category: "gift",
    cocoaPercent: null,
    weightGrams: 160,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739131/chocoluxe/products/hop-socola-truffle-8-vien.jpg",
    description: `GIỚI THIỆU
Hộp truffle 8 viên mang vẻ ngoài trang nhã, phù hợp làm quà cảm ơn hoặc sinh nhật.

HƯƠNG VỊ
Các viên truffle mềm mịn, đa dạng lớp phủ và sắc thái cacao.

GỢI Ý THƯỞNG THỨC
Bày ra đĩa nhỏ, thưởng thức với trà hoặc cà phê.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nơi có nhiệt độ cao. Bọc kín sau khi mở và tham khảo hướng dẫn bảo quản trên bao bì.`
  },
  {
    id: 27,
    stock: 5,
    slug: "hop-socola-hong",
    name: "Hộp socola quà tặng hồng",
    price: 469000,
    category: "gift",
    cocoaPercent: null,
    weightGrams: 280,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739132/chocoluxe/products/hop-socola-hong.jpg",
    description: `GIỚI THIỆU
Hộp socola tông hồng dành cho người thích món quà ngọt ngào và tinh tế.

HƯƠNG VỊ
Tổng hợp nhiều viên socola trang trí bắt mắt và hương vị phong phú.

GỢI Ý THƯỞNG THỨC
Phù hợp tặng sinh nhật, kỷ niệm hoặc những ngày muốn tạo bất ngờ.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nơi có nhiệt độ cao. Bọc kín sau khi mở và tham khảo hướng dẫn bảo quản trên bao bì.`
  },
  {
    id: 28,
    stock: 12,
    slug: "hop-socola-16-vien",
    name: "Hộp socola tuyển chọn 16 viên",
    price: 529000,
    category: "gift",
    cocoaPercent: null,
    weightGrams: 320,
    image: "https://res.cloudinary.com/oudlwfka/image/upload/v1796739133/chocoluxe/products/hop-socola-16-vien.jpg",
    description: `GIỚI THIỆU
Hộp socola 16 viên là món quà trang trọng dành cho gia đình, đối tác hoặc bạn bè.

HƯƠNG VỊ
Nhiều loại praline mang đến trải nghiệm đa dạng trong một hộp quà.

GỢI Ý THƯỞNG THỨC
Chia sẻ cùng người thân trong các buổi gặp gỡ hoặc dịp lễ.

BẢO QUẢN
Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nơi có nhiệt độ cao. Bọc kín sau khi mở và tham khảo hướng dẫn bảo quản trên bao bì.`
  }
];

export default products;
