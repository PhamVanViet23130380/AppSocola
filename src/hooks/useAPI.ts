import { useEffect, useState } from "react";

function useAPI<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Không thể tải dữ liệu");
        return response.json() as Promise<T>;
      })
      .then((result) => setData(result))
      .catch(() => {
        if (!controller.signal.aborted) setError("Không thể kết nối API");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [url]);

  return { data, loading, error };
}

export default useAPI;
