import model from "../models/chatbot.json";

export type Intent = "GREETING" | "SEARCH_PRODUCT" | "PRICE_QUERY" | "RECOMMEND_PRODUCT" | "COCOA_INFO" | "STOCK_QUERY" | "PROMOTION" | "ORDER_HELP" | "PAYMENT_HELP" | "SHIPPING_HELP" | "STORAGE_INFO" | "OUT_OF_SCOPE";

export function normalizeText(text: string) {
    return text.toLowerCase().replace(/đ/g, "d").normalize("NFD")
        .replace(/\p{M}/gu, "").match(/[a-z0-9]+/g)?.join(" ") || "";
}

function vectorize(text: string) {
    const tokens = text.split(" ").filter(Boolean);
    const features: [number, number][] = [];
    let offset = 0;
    for (const part of model.vectorizers) {
        const vocabulary: Record<string, number | undefined> = part.vocabulary;
        const counts = new Map<number, number>();
        function add(token: string) {
            if (!Object.hasOwn(vocabulary, token)) return;
            const index = vocabulary[token];
            if (index === undefined) return;
            counts.set(index, (counts.get(index) || 0) + 1);
        }
        if (part.kind === "word") {
            tokens.forEach((token, i) => {
                add(token);
                if (i > 0) add(`${tokens[i - 1]} ${token}`);
            });
        } else {
            for (let n = 3; n <= 5; n++) {
                for (let i = 0; i + n <= text.length; i++) add(text.slice(i, i + n));
            }
        }
        const vector = Array.from(counts, ([index, count]) => [index, count * part.idf[index]] as const);
        const norm = Math.sqrt(vector.reduce((sum, [, value]) => sum + value * value, 0));
        if (norm > 0) {
            for (const [index, value] of vector) features.push([offset + index, value / norm]);
        }
        offset += part.idf.length;
    }
    return features;
}

export function predictIntent(text: string) {
    const vector = vectorize(normalizeText(text));
    const scores = model.intercept.map((bias, k) => vector.reduce(
        (sum, [index, value]) => sum + model.coefficients[k][index] * value, bias));
    const max = Math.max(...scores);
    const weights = scores.map(score => Math.exp(score - max));
    const total = weights.reduce((sum, value) => sum + value, 0);
    const index = scores.indexOf(max);
    const confidence = weights[index] / total;
    const intent = model.classes[index] as Intent;
    return { intent, confidence, accepted: vector.length > 0 && confidence >= model.threshold && intent !== "OUT_OF_SCOPE" };
}
