export const newsCategories = [
    { id: "all", name: "Tất cả" },
    { id: "kien-thuc", name: "Kiến thức socola" },
    { id: "meo-hay", name: "Mẹo hay" },
    { id: "qua-tang", name: "Gợi ý quà tặng" }
];

export function getNewsCategoryName(category: string) {
    return newsCategories.find((item) => item.id === category)?.name || "Tin tức";
}
