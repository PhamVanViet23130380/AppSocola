import { websiteImages } from "../../constants/websiteImages";
import "./Footer.css"
import { Link, useMatch } from "react-router";
import { CATEGORIES_API, type Category } from "../../api/productApi";
import useAPI from "../../hooks/useAPI";

function Footer() {
    const isOrderPage = useMatch("/order") !== null
    const isSuccessPage = useMatch("/order/success") !== null
    const footerClass = (isOrderPage || isSuccessPage) ? "footer footerOrder" : "footer"

    const { data: categories } = useAPI<Category[]>(CATEGORIES_API);

    return (
        <footer className={footerClass} id="contact">
            <div className="footerContent">
                <div className="footerColumn footerBrand">
                    <h2>CHOCOLUXE</h2>
                    <p><i className="fa-solid fa-location-dot"></i> Địa chỉ: Trường ĐH Nông Lâm tp.HCM</p>
                    <p><i className="fa-solid fa-envelope"></i> Email: appsocola@gmail.com</p>
                    <p><i className="fa-solid fa-phone"></i> Điện thoại: 0123 456 789</p>
                    <p><i className="fa-solid fa-globe"></i> Cửa hàng socola trực tuyến</p>
                </div>

                <div className="footerColumn">
                    <h2>SẢN PHẨM</h2>
                    {(categories ?? []).map((category) => (
                        <Link
                            key={category.id}
                            to={`/san-pham?category=${encodeURIComponent(category.slug)}`}
                        >
                            {category.name}
                        </Link>
                    ))}
                    <Link to="/san-pham">Xem tất cả sản phẩm</Link>
                </div>

                <div className="footerColumn">
                    <h2>GALLERY</h2>
                    <div className="gallery">
                        <img src={websiteImages.footer1} alt="Chocolate 1"/>
                        <img src={websiteImages.footer2} alt="Chocolate 2"/>
                        <img src={websiteImages.footer3} alt="Chocolate 3"/>
                        <img src={websiteImages.footer4} alt="Chocolate 4"/>
                        <img src={websiteImages.footer5} alt="Chocolate 5"/>
                        <img src={websiteImages.footer6} alt="Chocolate 6"/>
                    </div>
                </div>

                <div className="footerColumn">
                    <h2>HỖ TRỢ KHÁCH HÀNG</h2>
                    <Link to="/huong-dan-mua-hang">Hướng dẫn mua hàng</Link>
                    <Link to="/chinh-sach-giao-hang">Chính sách giao hàng</Link>
                    <a href="/#returnPolicy">Chính sách đổi trả</a>
                    <a href="/#faq">Câu hỏi thường gặp</a>
                    <Link to="/lien-he">Liên hệ</Link>
                </div>
            </div>

            <div className="footerBottom">
                <p>© 2026 ChocoLuxe - Socola Việt Nam</p>
                <div className="footerSocials" aria-label="Mạng xã hội">
                    <span><i className="fa-brands fa-facebook-f" aria-hidden="true"></i></span>
                    <span><i className="fa-brands fa-pinterest-p" aria-hidden="true"></i></span>
                    <span><i className="fa-brands fa-instagram" aria-hidden="true"></i></span>
                    <span><i className="fa-brands fa-youtube" aria-hidden="true"></i></span>
                </div>
            </div>
        </footer>
    )
}

export default Footer
