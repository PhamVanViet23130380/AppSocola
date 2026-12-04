import fs from "node:fs";
import { collections } from "../src/pages/Collections/collectionsData.ts";

const dbPath = "db.json";
const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));

db.collections = collections.map((collection) => ({
  ...collection,
  category: collection.id
}));

fs.writeFileSync(dbPath, JSON.stringify(db, null, 2) + "\n", "utf8");
console.log(`Đã thêm ${db.collections.length} bộ sưu tập vào db.json`);
console.log(`Sản phẩm: ${db.products?.length ?? 0}, Tin tức: ${db.news?.length ?? 0}`);
