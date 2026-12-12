import { useEffect, useState } from "react";
import { getBestSellerStats, type BestSellerStat } from "../api/productApi";

export default function useBestSellers() {
    const [data, setData] = useState<BestSellerStat[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let controller: AbortController | undefined;
        function load() {
            controller?.abort();
            const request = new AbortController();
            controller = request;
            setLoading(true);
            getBestSellerStats(request.signal)
                .then(result => {
                    if (request.signal.aborted) return;
                    setData(result);
                    setError("");
                })
                .catch((err: unknown) => {
                    if (request.signal.aborted) return;
                    setError(err instanceof Error ? err.message : "Không thể tải dữ liệu bán chạy.");
                })
                .finally(() => {
                    if (!request.signal.aborted) setLoading(false);
                });
        }
        load();
        window.addEventListener("focus", load);
        return () => {
            controller?.abort();
            window.removeEventListener("focus", load);
        };
    }, []);

    return { data, loading, error };
}
