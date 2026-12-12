import type { NewsArticle } from "../types/news";
import { API_BASE_URL, apiRequest } from "./apiConfig";

export const NEWS_API = `${API_BASE_URL}/news`;

export function getNewsBySlugUrl(slug: string): string {
    return `${NEWS_API}?slug=${encodeURIComponent(slug)}`;
}

export function getNews(): Promise<NewsArticle[]> {
    return apiRequest<NewsArticle[]>("/news");
}

export async function getNewsBySlug(slug: string): Promise<NewsArticle | null> {
    const articles = await apiRequest<NewsArticle[]>(`/news?slug=${encodeURIComponent(slug)}`);
    return articles[0] ?? null;
}
