import axios, { type AxiosRequestConfig } from "axios";
import { useAuth } from "@/store/auth";

const baseURL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

type Envelope<T> = { success: true; data: T; meta?: unknown } | { success: false; error: { message: string } };

export const client = axios.create({ baseURL, headers: { "Content-Type": "application/json" } });

client.interceptors.request.use((config) => {
  const token = useAuth.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (config.data instanceof FormData) delete config.headers["Content-Type"];
  return config;
});

let refreshPromise: Promise<void> | null = null;

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as AxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status !== 401 || original._retry) throw error;
    const state = useAuth.getState();
    if (!state.refreshToken) {
      state.clear();
      throw error;
    }
    if (!refreshPromise) {
      refreshPromise = client
        .post<Envelope<{ user: unknown; accessToken: string; refreshToken: string }>>("/auth/refresh", { refreshToken: state.refreshToken })
        .then((response) => {
          if (!response.data.success) throw new Error("Refresh failed");
          state.setSession(response.data.data as Parameters<typeof state.setSession>[0]);
        })
        .catch(() => {
          state.clear();
          throw error;
        })
        .finally(() => {
          refreshPromise = null;
        });
    }
    await refreshPromise;
    original._retry = true;
    return client(original);
  }
);

export async function api<T>(path: string, config: AxiosRequestConfig = {}): Promise<T> {
  const response = await client.request<Envelope<T>>({ url: path, ...config });
  if (response.status === 204) return undefined as T;
  const payload = response.data;
  if (!payload.success) throw new Error("error" in payload ? payload.error.message : "Request failed");
  return payload.data;
}

export async function apiList<T>(path: string, config: AxiosRequestConfig = {}) {
  const response = await client.request<{ success: true; data: T; meta?: { page: number; limit: number; total: number; pages: number } } | { success: false; error: { message: string } }>({ url: path, ...config });
  const payload = response.data;
  if (!payload.success) throw new Error(payload.error.message);
  return { items: payload.data, meta: payload.meta };
}

export async function logoutApi() {
  const refreshToken = useAuth.getState().refreshToken;
  if (refreshToken) {
    await client.post("/auth/logout", { refreshToken }).catch(() => undefined);
  }
  useAuth.getState().clear();
}
