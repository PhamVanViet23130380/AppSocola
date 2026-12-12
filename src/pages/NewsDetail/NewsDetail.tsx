import { NEWS_API, getNewsBySlugUrl } from "../../api/newsApi";
import { Link, useParams } from "react-router";
import { getNewsCategoryName } from "../../constants/newsCategories";
import type { NewsArticle } from "../../types/news";
import useAPI from "../../hooks/useAPI";
import "./NewsDetail.css";

function NewsDetail() {
    const { slug } = useParams();
    return <NewsDetailContent key={slug} slug={slug || ""} />;
}

function NewsDetailContent({ slug }: { slug: string }) {
    const { data, loading, error } = useAPI<NewsArticle[]>(
        getNewsBySlugUrl(slug)
    );
    const { data: newsData } = useAPI<NewsArticle[]>(NEWS_API);
    const article = data?.[0];

    if (loading) {
        return (
            <main className="news-detail-page">
                <div className="news-detail-container">
                    <p>Đang tải bài viết...</p>
                </div>
            </main>
        );
    }

    if (error) {
        return (
            <main className="news-detail-page">
                <div className="news-detail-container">
                    <h1>Không thể tải bài viết</h1>
                    <p>{error}. Vui lòng thử lại.</p>
                    <Link to="/tin-tuc">Quay lại Tin tức</Link>
                </div>
            </main>
        );
    }

    if (!article) {
        return (
            <main className="news-detail-page">
                <div className="news-detail-container">
                    <h1>Không tìm thấy bài viết</h1>
                    <Link to="/tin-tuc">Quay lại Tin tức</Link>
                </div>
            </main>
        );
    }

    const relatedNews = (newsData || [])
        .filter((item) => item.category === article.category && item.id !== article.id)
        .slice(0, 2);

    return (
        <main className="news-detail-page">
            <div className="news-detail-container">
                <nav className="news-detail-breadcrumb" aria-label="Đường dẫn trang">
                    <Link to="/">Trang chủ</Link>
                    <span>/</span>
                    <Link to="/tin-tuc">Tin tức</Link>
                    <span>/</span>
                    <span>{article.title}</span>
                </nav>

                <article className="news-detail-article">
                    <p className="news-detail-meta">
                        {getNewsCategoryName(article.category)} · {article.date}
                    </p>
                    <h1>{article.title}</h1>
                    <p className="news-detail-summary">{article.summary}</p>
                    <div className="news-detail-image">
                        <img src={article.image} alt={article.title} />
                    </div>
                    <div className="news-detail-content">
                        {article.content.map((paragraph, index) => (
                            <p key={index}>{paragraph}</p>
                        ))}
                    </div>
                    <Link className="news-detail-back" to="/tin-tuc">← Quay lại Tin tức</Link>
                </article>

                {relatedNews.length > 0 && (
                    <section className="news-related">
                        <h2>Bài viết liên quan</h2>
                        <div className="news-related-list">
                            {relatedNews.map((item) => (
                                <Link key={item.id} to={`/tin-tuc/${item.slug}`} className="news-related-card">
                                    <img src={item.image} alt={item.title} />
                                    <div>
                                        <span>{getNewsCategoryName(item.category)}</span>
                                        <h3>{item.title}</h3>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </main>
    );
}

export default NewsDetail;
