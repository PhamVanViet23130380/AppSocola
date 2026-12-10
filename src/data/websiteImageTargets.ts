import type { websiteImages } from "./websiteImages";

export type WebsiteImageKey = keyof typeof websiteImages;

export type WebsiteImageTarget = {
    key: WebsiteImageKey;
    group: string;
    name: string;
    local: boolean;
    collection?: string;
};

export const websiteImageTargets: WebsiteImageTarget[] = [
    { key: "homeBanner", group: "banners", name: "banner-trang-chu", local: true },
    { key: "login", group: "auth", name: "login-chocolate", local: true },
    { key: "register", group: "auth", name: "register-chocolate", local: true },
    { key: "about1", group: "about", name: "gioi-thieu-1", local: false },
    { key: "about2", group: "about", name: "gioi-thieu-2", local: false },
    { key: "about3", group: "about", name: "gioi-thieu-3", local: false },
    { key: "about4", group: "about", name: "gioi-thieu-4", local: false },
    { key: "about5", group: "about", name: "gioi-thieu-5", local: false },
    { key: "about6", group: "about", name: "gioi-thieu-6", local: false },
    { key: "about7", group: "about", name: "gioi-thieu-7", local: false },
    { key: "about8", group: "about", name: "gioi-thieu-8", local: false },
    { key: "about9", group: "about", name: "gioi-thieu-9", local: false },
    { key: "footer1", group: "footer", name: "footer-1", local: false },
    { key: "footer2", group: "footer", name: "footer-2", local: false },
    { key: "footer3", group: "footer", name: "footer-3", local: false },
    { key: "footer4", group: "footer", name: "footer-4", local: false },
    { key: "footer5", group: "footer", name: "footer-5", local: false },
    { key: "footer6", group: "footer", name: "footer-6", local: false },
    { key: "contact", group: "contact", name: "lien-he", local: false },
    { key: "collectionValentine", group: "collections", name: "valentine", local: false, collection: "valentine" },
    { key: "collectionBirthday", group: "collections", name: "birthday", local: false, collection: "birthday" },
    { key: "collectionAnniversary", group: "collections", name: "anniversary", local: false, collection: "anniversary" },
    { key: "collectionHoliday", group: "collections", name: "holiday", local: false, collection: "holiday" },
    { key: "collectionCorporate", group: "collections", name: "corporate", local: false, collection: "corporate" },
];
