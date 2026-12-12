import { websiteImages } from "../../constants/websiteImages";
import "./About.css";
const pictures = [
  websiteImages.about1,
  websiteImages.about2,
  websiteImages.about3,
  websiteImages.about4,
  websiteImages.about5,
  websiteImages.about6,
  websiteImages.about7,
  websiteImages.about8,
  websiteImages.about9
];

const origins = [
  {
    name: "Bến Tre",
    note: "Dấu ấn miền sông nước",
    title: "Hương vị trái cây dịu dàng",
    description:
      "Vùng đất phù sa miền Tây gợi cảm hứng cho những thanh socola có hương thơm mềm mại, tươi sáng và hậu vị dễ chịu.",
    image: pictures[3],
  },
  {
    name: "Tiền Giang",
    note: "Nét đặc trưng miền nhiệt đới",
    title: "Tinh tế trong từng tầng hương",
    description:
      "Từ câu chuyện của các vùng trồng cacao Việt Nam, chúng tôi tìm kiếm sự cân bằng giữa vị đậm, vị chua thanh và nét ngọt tự nhiên.",
    image: pictures[4],
  },
  {
    name: "Đắk Lắk",
    note: "Cảm hứng từ đất đỏ bazan",
    title: "Đậm đà và sâu lắng",
    description:
      "Sắc nâu trầm của hạt cacao cùng những lớp hương phong phú là nguồn cảm hứng cho trải nghiệm thưởng thức đầy cá tính.",
    image: pictures[5],
  },
];

const steps = [
  { icon: "fa-seedling", title: "Chọn nguyên liệu", detail: "Tìm hiểu nguồn gốc cacao và cân nhắc sự hòa hợp giữa các nguyên liệu." },
  { icon: "fa-leaf", title: "Sơ chế tỉ mỉ", detail: "Mỗi công đoạn được chú trọng để giữ trọn đặc trưng của hạt cacao." },
  { icon: "fa-fire-flame-curved", title: "Rang hạt", detail: "Nhiệt độ và thời gian rang ảnh hưởng đến màu sắc, hương thơm của socola." },
  { icon: "fa-blender", title: "Nghiền mịn", detail: "Kết cấu mượt mà giúp trải nghiệm socola trở nên dễ chịu hơn." },
  { icon: "fa-cubes-stacked", title: "Tạo hình", detail: "Từng thanh socola và viên quà được tạo hình để vừa ngon vừa đẹp mắt." },
  { icon: "fa-gift", title: "Trao gửi", detail: "Hộp quà chỉn chu biến món socola thành lời nhắn tinh tế." },
];

const values = [
  { icon: "fa-heart", title: "Tận tâm", description: "Chú trọng những chi tiết nhỏ trong trải nghiệm lựa chọn và trao tặng socola." },
  { icon: "fa-seedling", title: "Cảm hứng Việt", description: "Trân trọng câu chuyện về cacao và nguồn nguyên liệu bản địa." },
  { icon: "fa-gem", title: "Tinh tế", description: "Đề cao thiết kế trang nhã, hương vị hài hòa và cảm xúc của người nhận." },
  { icon: "fa-hand-holding-heart", title: "Kết nối", description: "Tin rằng một món quà nhỏ cũng có thể làm khoảnh khắc trở nên đáng nhớ." },
];

type SectionIntroProps = {
  eyebrow: string;
  title: string;
  description?: string;
};

function SectionIntro({ eyebrow, title, description }: SectionIntroProps) {
  return (
    <div className="about-section-intro">
      <span className="about-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function About() {
  return (
    <main className="about-page">
      <section className="about-hero" aria-labelledby="about-heading">
        <div className="about-container about-hero-layout">
          <div className="about-hero-copy">
            <span className="about-hero-tag"><i className="fa-solid fa-leaf" aria-hidden="true"/> CÂU CHUYỆN THƯƠNG HIỆU</span>
            <h1 id="about-heading">Hành trình đánh thức vị giác từ hạt cacao bản địa</h1>
            <p>
              Socola không chỉ là một món ngọt. Đó còn là niềm vui được sẻ chia,
              là sự tinh tế trong từng hương vị và là cách chúng ta trao nhau những khoảnh khắc ngọt ngào.
            </p>
            <div className="about-hero-actions">
              <a className="about-button about-button-light" href="#cau-chuyen">Khám phá câu chuyện <i className="fa-solid fa-arrow-down" aria-hidden="true"/></a>
              <a className="about-text-link" href="#quy-trinh">Tìm hiểu quy trình <i className="fa-solid fa-arrow-right" aria-hidden="true"/></a>
            </div>
          </div>
          <div className="about-hero-photo">
            <img src={pictures[0]} alt="Nghệ nhân đang tạo hình socola thủ công" fetchPriority="high" />
            <div className="about-photo-note">
              <span className="about-note-quote">“</span>
              <p>Mỗi hương vị đều có một câu chuyện để kể.</p>
              <small>ChocoLuxe · Cảm hứng từ cacao</small>
            </div>
          </div>
        </div>
      </section>

      <section className="about-section about-story" id="cau-chuyen" aria-labelledby="story-heading">
        <div className="about-container about-story-layout">
          <div className="about-story-photos">
            <img src={pictures[1]} alt="Trái cacao được thu hoạch tại vườn" loading="lazy" />
            <img src={pictures[2]} alt="Quá trình chế biến cacao thủ công" loading="lazy" />
          </div>
          <div className="about-story-copy">
            <span className="about-eyebrow">TÂM HUYẾT & CẢM HỨNG</span>
            <h2 id="story-heading">Từ tình yêu cacao đến những món quà ngọt ngào</h2>
            <p>
              Việt Nam có nhiều vùng trồng cacao mang những đặc trưng riêng về khí hậu, đất đai
              và hương vị. Câu chuyện của những hạt cacao ấy chính là cảm hứng cho ChocoLuxe.
            </p>
            <p>
              Chúng tôi mong muốn mang đến một không gian để mọi người khám phá socola, lựa chọn
              hương vị yêu thích và tìm thấy món quà phù hợp với từng dịp đặc biệt.
            </p>
            <p>
              Từ cách giới thiệu sản phẩm đến việc gói ghém lời chúc, ChocoLuxe hướng tới trải
              nghiệm mua sắm gần gũi nhưng vẫn giữ được nét tinh tế và chỉn chu.
            </p>
            <div className="about-story-points" aria-label="Ba điều chúng tôi hướng đến">
              <div><strong>01</strong><span>Hương vị<br/>đáng nhớ</span></div>
              <div><strong>02</strong><span>Món quà<br/>tinh tế</span></div>
              <div><strong>03</strong><span>Khoảnh khắc<br/>gắn kết</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="about-section about-origins" id="vung-cacao" aria-labelledby="origins-heading">
        <div className="about-container">
          <SectionIntro eyebrow="HƯƠNG VỊ TỪ THIÊN NHIÊN" title="Cảm hứng từ những vùng cacao Việt Nam"
            description="Mỗi vùng đất mang một sắc thái riêng. Cùng tìm hiểu những câu chuyện hương vị gợi nên nét đặc trưng của cacao Việt." />
          <div className="about-origin-grid">
            {origins.map((origin) => (
              <article className="about-origin-card" key={origin.name}>
                <div className="about-origin-image">
                  <img src={origin.image} alt={`Hình ảnh nguyên liệu cacao gợi cảm hứng từ ${origin.name}`} loading="lazy" />
                  <span className="about-image-badge">{origin.name}</span>
                </div>
                <div className="about-origin-content">
                  <span className="about-origin-note"><i className="fa-solid fa-location-dot" aria-hidden="true" /> {origin.note}</span>
                  <h3>{origin.title}</h3>
                  <p>{origin.description}</p>
                  <span className="about-origin-foot">Cảm hứng cacao Việt Nam <i className="fa-solid fa-leaf" aria-hidden="true" /></span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-section about-process" id="quy-trinh" aria-labelledby="process-heading">
        <div className="about-container">
          <SectionIntro eyebrow="TỪ HẠT CACAO ĐẾN THANH SOCOLA" title="Hành trình chế tác đầy cảm hứng"
            description="Khám phá sáu công đoạn tiêu biểu trong quá trình tạo nên những thanh socola mà chúng ta yêu thích." />
          <div className="about-steps">
            {steps.map((step, index) => (
              <article className="about-step" key={step.title}>
                <span className="about-step-index">{String(index + 1).padStart(2, '0')}</span>
                <div className="about-step-icon"><i className={`fa-solid ${step.icon}`} aria-hidden="true" /></div>
                <h3>{step.title}</h3>
                <p>{step.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-section about-values" aria-labelledby="values-heading">
        <div className="about-container">
          <SectionIntro eyebrow="ĐIỀU CHÚNG TÔI TRÂN TRỌNG" title="Những giá trị làm nên ChocoLuxe"
            description="Sự chân thành, cảm hứng từ nguyên liệu và niềm vui trao tặng là nền tảng cho trải nghiệm mà chúng tôi hướng tới." />
          <div className="about-values-grid">
            {values.map((value) => (
              <article className="about-value-card" key={value.title}>
                <span className="about-value-icon"><i className={`fa-solid ${value.icon}`} aria-hidden="true" /></span>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-section about-quote-section" aria-label="Thông điệp từ ChocoLuxe">
        <div className="about-container about-quote-layout">
          <div className="about-quote-image"><img src={pictures[6]} alt="Nghệ nhân quan sát và thưởng thức socola" loading="lazy" /></div>
          <div className="about-quote-copy">
            <span className="about-eyebrow">CẢM HỨNG CỦA CHÚNG TÔI</span>
            <blockquote>“Socola không chỉ để nếm, đó là một cách trao gửi cảm xúc.”</blockquote>
            <p>
              Một thanh socola trong buổi chiều thư thả, một hộp quà dành cho người thương
              hay lời cảm ơn được gói ghém cẩn thận — điều đáng nhớ nằm ở cảm xúc phía sau món quà.
            </p>
            <span className="about-quote-signature">ChocoLuxe <span>· Những khoảnh khắc ngọt ngào</span></span>
          </div>
        </div>
      </section>

      <section className="about-section about-experience" aria-labelledby="experience-heading">
        <div className="about-container">
          <SectionIntro eyebrow="KHÔNG GIAN THƯỞNG THỨC" title="Socola cho từng khoảnh khắc"
            description="Dù thưởng thức một mình hay dành tặng người quan trọng, mỗi lựa chọn đều có thể mang một câu chuyện riêng." />
          <div className="about-experience-grid">
            <article className="about-experience-card">
              <img src={pictures[7]} alt="Không gian thưởng thức socola ấm áp" loading="lazy" />
              <div><span className="about-eyebrow">CHẠM VÀO VỊ GIÁC</span><h3>Một phút thư thái cho riêng mình</h3><p>Chậm lại một chút để cảm nhận hương cacao, kết cấu và dư vị ở từng miếng socola.</p></div>
            </article>
            <article className="about-experience-card">
              <img src={pictures[8]} alt="Không gian trưng bày những món quà socola" loading="lazy" />
              <div><span className="about-eyebrow">TRAO GỬI YÊU THƯƠNG</span><h3>Món quà nhỏ, lời nhắn lớn</h3><p>Chọn một hộp socola tinh tế để chúc mừng, cảm ơn hoặc đơn giản là quan tâm ai đó.</p></div>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}

export default About;
