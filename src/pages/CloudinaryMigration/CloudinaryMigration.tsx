import { useState } from "react";
import { isCloudinaryImage } from "../../data/cloudinary";
import { syncProductImages, migrateImage } from "../../data/websiteImageMigration";
import { websiteImages } from "../../data/websiteImages";
import { websiteImageTargets, type WebsiteImageKey, type WebsiteImageTarget } from "../../data/websiteImageTargets";
import "./CloudinaryMigration.css";

type ImageResults = Partial<Record<WebsiteImageKey, string>>;

function CloudinaryMigration() {
    const [results, setResults] = useState<ImageResults>(() => Object.fromEntries(
        websiteImageTargets.filter(target => isCloudinaryImage(websiteImages[target.key]))
            .map(target => [target.key, websiteImages[target.key]])
    ));
    const [errors, setErrors] = useState<Partial<Record<WebsiteImageKey, string>>>({});
    const [files, setFiles] = useState<Partial<Record<WebsiteImageKey, File>>>({});
    const [active, setActive] = useState<WebsiteImageKey | null>(null);
    const [running, setRunning] = useState(false);
    const [message, setMessage] = useState("");
    const [allowRemote, setAllowRemote] = useState(false);
    const done = websiteImageTargets.filter(target => Boolean(results[target.key])).length;
    const pending = websiteImageTargets.filter(target => !results[target.key]);
    const allowed = (target: WebsiteImageTarget) => target.local || allowRemote || Boolean(files[target.key]);

    async function sync() {
        setRunning(true);
        setMessage("");
        try {
            setMessage(`Đã cập nhật ${await syncProductImages()} trường ảnh tin tức/đơn hàng.`);
        } catch (error) {
            setMessage(error instanceof Error ? error.message : "Đồng bộ thất bại");
        } finally {
            setRunning(false);
        }
    }

    async function migrate(targets: WebsiteImageTarget[]) {
        setRunning(true);
        setMessage("");
        let count = 0;
        for (const target of targets) {
            if (!allowed(target)) continue;
            setActive(target.key);
            setErrors(previous => ({ ...previous, [target.key]: "" }));
            try {
                const url = await migrateImage(target, files[target.key]);
                setResults(previous => ({ ...previous, [target.key]: url }));
                count++;
            } catch (error) {
                setErrors(previous => ({ ...previous, [target.key]: error instanceof Error ? error.message : "Upload thất bại" }));
            }
        }
        setActive(null);
        setRunning(false);
        setMessage(`Đã xử lý thành công ${count} ảnh trong lượt này. Các ảnh lỗi giữ đường dẫn cũ.`);
    }

    function download() {
        const values = websiteImageTargets.map(target => {
            const value = results[target.key];
            const source = value ? JSON.stringify(value) : target.key === "homeBanner" ? "bannerHome" : JSON.stringify(websiteImages[target.key]);
            return `    ${target.key}: ${source},`;
        });
        const bannerImport = !results.homeBanner ? 'import bannerHome from "../assets/banners/banner-trang-chu.jpg";\n\n' : "";
        const content = `${bannerImport}export const websiteImages = {\n${values.join("\n")}\n};\n`;
        const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = "websiteImages.ts";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setMessage("Chép file websiteImages.ts vừa tải vào src/data để lưu URL vào source.");
    }

    return (
        <main className="cloud-migration">
            <h1>Chuyển ảnh nội dung website lên Cloudinary</h1>
            <p>Công cụ tạm thời. Không upload lại 28 ảnh sản phẩm.</p>
            <div className="cloud-migration-actions">
                <button disabled={running} onClick={() => void sync()}>Đồng bộ ảnh tin tức và đơn hàng</button>
                <button disabled={running || !pending.some(allowed)} onClick={() => void migrate(pending.filter(allowed).slice(0, 1))}>Upload thử 1 ảnh</button>
                <button disabled={running || done === 0 || !pending.some(allowed)} onClick={() => void migrate(pending.filter(allowed))}>Upload tất cả ảnh được phép</button>
                <button disabled={running || done === 0} onClick={download}>Tải websiteImages.ts</button>
            </div>
            <label><input type="checkbox" checked={allowRemote} disabled={running} onChange={event => setAllowRemote(event.target.checked)} /> Tôi có quyền lưu lại những ảnh từ nguồn bên ngoài.</label>
            <p><strong>{done}/{websiteImageTargets.length}</strong> ảnh nội dung đã dùng Cloudinary</p>
            <progress value={done} max={websiteImageTargets.length} />
            {message && <p role="status">{message}</p>}
            <table>
                <thead><tr><th>Ảnh</th><th>Tên / thư mục</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
                <tbody>
                    {websiteImageTargets.map(target => (
                        <tr key={target.key}>
                            <td><img src={results[target.key] || websiteImages[target.key]} alt={target.name} /></td>
                            <td>{target.name}<small>chocoluxe/{target.group}</small></td>
                            <td>{results[target.key] ? <span className="cloud-migration-success">Đã lưu Cloudinary</span> : active === target.key ? "Đang chuyển ảnh..." : errors[target.key] ? <span className="cloud-migration-error">{errors[target.key]}</span> : "Chưa chuyển"}</td>
                            <td>
                                {!results[target.key] && <div className="cloud-migration-row-actions">
                                    <input aria-label={`Chọn ảnh thay thế ${target.name}`} type="file" accept="image/jpeg,image/png,image/webp" disabled={running} onChange={event => setFiles(previous => ({ ...previous, [target.key]: event.target.files?.[0] }))} />
                                    <button disabled={running || !allowed(target)} onClick={() => void migrate([target])}>Upload</button>
                                </div>}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </main>
    );
}

export default CloudinaryMigration;
