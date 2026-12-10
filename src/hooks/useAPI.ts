import { apiFetch } from "../api/apiConfig";
import { useEffect, useState } from "react";

function useAPI<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!url.includes("/products")) return;
    const refresh = () => setReload(value => value + 1);
    window.addEventListener("stock-change", refresh);
    return () => window.removeEventListener("stock-change", refresh);
  }, [url]);

  useEffect(() => {
    const controller = new AbortController();

    apiFetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Không thể tải dữ liệu");
        return response.json() as Promise<T>;
      })
      .then((result) => {
        setData(result);
        setError("");
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Không thể kết nối API");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [url, reload]);

  return { data, loading, error };
}

export default useAPI;
