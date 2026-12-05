import { API_BASE_URL, apiRequest } from "./apiConfig";

export type Collection = {
    id: string;
    category: string;
    productId: number;
    eyebrow: string;
    name: string;
    tagline: string;
    description: string;
    fromPrice: number;
    image: string;
    imageAlt: string;
    tags: string[];
    details: string[];
};

export const COLLECTIONS_API = `${API_BASE_URL}/collections`;

export function getCollections(): Promise<Collection[]> {
    return apiRequest<Collection[]>("/collections");
}
