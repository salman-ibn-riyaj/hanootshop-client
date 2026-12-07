export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export async function apiGet<T>(path: string, init?: RequestInit): Promise<ApiResponse<T>> {
  const apiProxyTarget = process.env.API_PROXY_TARGET ?? "http://localhost:5000";
  const response = await fetch(new URL(path, apiProxyTarget), {
    ...init,
    cache: init?.cache ?? "no-store",
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }
  return response.json() as Promise<ApiResponse<T>>;
}
