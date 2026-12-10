import { websiteImages } from "../../data/websiteImages";
import { useMatch } from "react-router"
import "./Footer.css"

function Footer() {
    const isOrderPage = useMatch("/order") !== null
    const isSuccessPage = useMatch("/order/success") !== null
    const footerClass = (isOrderPage || isSuccessPage) ? "footer footerOrder" : "footer"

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
                    <a href="/#products">Sô cô la tươi Truffle</a>
                    <a href="/#products">Sô cô la Single Origin</a>
                    <a href="/#products">Sô cô la bọc hạt</a>
                    <a href="/#products">Thanh trái cây và hạt</a>
                    <a href="/#products">Bộ quà tặng</a>
                    <a href="/#products">Bộ quà du lịch</a>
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
                    <a href="/#buyingGuide">Hướng dẫn mua hàng</a>
                    <a href="/#shippingPolicy">Chính sách giao hàng</a>
                    <a href="/#returnPolicy">Chính sách đổi trả</a>
                    <a href="/#faq">Câu hỏi thường gặp</a>
                    <a href="/lien-he">Liên hệ</a>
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
