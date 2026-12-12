import type { Product } from "../types/product";
import { getProductPrice } from "../utils/productPrice";
import tree from "../models/behaviorTree.json";

export const categories = ["dark", "milk", "nuts", "gift"] as const;
export type Category = typeof categories[number];
export type BehaviorAction = "view" | "search" | "favorite" | "cart" | "purchase";
export type Behavior = {
    id: string;
    action: BehaviorAction;
    product_id: number | null;
    category: Category | null;
    created_at: string;
};

export const weights: Record<BehaviorAction, number> = { view: 1, search: 2, favorite: 4, cart: 5, purchase: 8 };
export const historyLimit = 500;
export const historyDays = 90;
const day = 86400000;

export function validHistory(events: Behavior[], now = Date.now()) {
    return events.filter(e => e && Object.hasOwn(weights, e.action) && Number.isFinite(Date.parse(e.created_at))
        && Date.parse(e.created_at) <= now + 300000 && now - Date.parse(e.created_at) <= historyDays * day)
        .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0, historyLimit);
}

export function predictCategory(features: number[]): Record<string, number> {
    let index = 0;
    for (let i = 0; i < tree.nodes.length; i++) {
        const node = tree.nodes[index];
        if (node.probabilities) return Object.fromEntries(tree.classes.map((c, j) => [c, node.probabilities![j]]));
        if (node.feature === undefined || node.threshold === undefined || node.left === undefined || node.right === undefined) break;
        index = Math.fround(features[node.feature]) <= node.threshold ? node.left : node.right;
    }
    return {};
}

export function buildProfile(products: Product[], events: Behavior[], now = Date.now()) {
    const byId = new Map(products.map(p => [p.id, p]));
    const scores = [0, 0, 0, 0];
    const signals: { product: Product; weight: number }[] = [];
    for (const e of validHistory(events, now)) {
        const product = e.product_id === null ? undefined : byId.get(e.product_id);
        const category = product?.category ?? e.category;
        const index = categories.indexOf(category as Category);
        if (index < 0) continue;
        const weight = weights[e.action] * Math.pow(0.5, Math.max(0, now - Date.parse(e.created_at)) / (14 * day));
        scores[index] += weight;
        if (product) signals.push({ product, weight });
    }
    const total = scores.reduce((a, b) => a + b, 0);
    return { shares: scores.map(s => total ? s / total : 0), total, signals };
}

function similarity(a: Product, b: Product) {
    const priceA = getProductPrice(a), priceB = getProductPrice(b);
    const price = 1 - Math.abs(priceA - priceB) / Math.max(1, priceA, priceB);
    const cocoa = a.cocoaPercent == null || b.cocoaPercent == null ? 0.5 : 1 - Math.min(1, Math.abs(a.cocoaPercent - b.cocoaPercent) / 100);
    const weight = 1 - Math.abs(a.weightGrams - b.weightGrams) / Math.max(1, a.weightGrams, b.weightGrams);
    return 0.6 * Number(a.category === b.category) + 0.2 * price + 0.15 * cocoa + 0.05 * weight;
}

export function rankProducts(products: Product[], events: Behavior[], context: Product[] = [], excluded: number[] = [], limit = 8, now = Date.now()) {
    const profile = buildProfile(products, events, now);
    const model = profile.total ? predictCategory(profile.shares) : {};
    const signalTotal = profile.signals.reduce((sum, s) => sum + s.weight, 0);
    const exclude = new Set([...excluded, ...context.map(p => p.id)]);
    const curated = [4, 1, 7, 10, 12];
    const seen = new Set<number>();
    return products.filter(p => {
        if (!Number.isInteger(p.stock) || p.stock <= 0 || exclude.has(p.id) || seen.has(p.id)) return false;
        seen.add(p.id);
        return true;
    })
        .map(product => {
            const share = profile.shares[categories.indexOf(product.category)] ?? 0;
            const content = signalTotal ? profile.signals.reduce((sum, s) => sum + s.weight * similarity(product, s.product), 0) / signalTotal : share;
            const personal = 0.55 * share + 0.30 * content + 0.15 * (model[product.category] ?? 0);
            const contextual = context.length ? Math.max(...context.map(p => similarity(p, product))) : 0;
            const fallback = curated.includes(product.id) ? 1 - curated.indexOf(product.id) / 10 : 0;
            const score = profile.total ? (context.length ? 0.7 * personal + 0.3 * contextual : personal) : (context.length ? contextual : fallback);
            return { product, score };
        }).sort((a, b) => b.score - a.score || getProductPrice(a.product) - getProductPrice(b.product) || a.product.id - b.product.id)
        .slice(0, limit).map(item => item.product);
}

export function searchCategory(products: Product[]): Category | null {
    if (!products.length) return null;
    const counts = categories.map(c => products.filter(p => p.category === c).length);
    const max = Math.max(...counts);
    return max / products.length >= 0.7 ? categories[counts.indexOf(max)] : null;
}
