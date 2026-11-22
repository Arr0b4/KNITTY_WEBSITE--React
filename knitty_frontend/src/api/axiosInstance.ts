import axios from "axios";
import {
	getAccessToken,
	getRefreshToken,
	setAccessToken,
	setRefreshToken,
} from "../types/token";

const rawEnv =
	import.meta.env.VITE_API_URL ||
	import.meta.env.VITE_BACKEND_URL ||
	"http://127.0.0.1:8000";

const normalized = String(rawEnv).trim().replace(/\/+$/, "");

const baseURL = normalized.endsWith("/api") ? normalized : `${normalized}/api`;

const axiosInstance = axios.create({
	baseURL,
	withCredentials: false,
});

axiosInstance.interceptors.request.use((config) => {
	const token = getAccessToken();
	if (token) {
		config.headers = config.headers ?? {};
		config.headers.Authorization = `Bearer ${token}`;
	}
	return config;
});


const NO_AUTH = [
	"/token/",
	"/token/refresh/",
	"/accounts/login/",
	"/accounts/register/",
	"/accounts/restore/request/",
	"/accounts/restore/confirm/",
];

let onUnauthorized: (() => void) | null = null;

export const setOnUnauthorized = (cb: (() => void) | null) => {
	onUnauthorized = cb;
};















type RefreshResponse = { access: string; refresh?: string };

let isRefreshing = false;
let refreshQueue: Array<(token: string | null) => void> = [];

function enqueueRefresh(cb: (token: string | null) => void) {
	refreshQueue.push(cb);
}

function resolveQueue(token: string | null) {
	for (const cb of refreshQueue) cb(token);
	refreshQueue = [];
}

async function refreshAccessToken(): Promise<string> {
	const refresh = getRefreshToken();
	if (!refresh) throw new Error("No refresh token");

	const resp = await axios.post<RefreshResponse>(
		`${baseURL}/accounts/token/refresh/`,
		{ refresh },
	);
	const access = resp.data?.access;

	if (!access) throw new Error("No access token in refresh response");

	setAccessToken(access);

	if (resp.data?.refresh) {
		setRefreshToken(resp.data.refresh);
	}

	return access;
}

axiosInstance.interceptors.response.use(
	(resp) => resp,
	async (err) => {
		const status = err?.response?.status;
		const originalRequest = err?.config;
		const url = String(originalRequest?.url || "");
		const isNoAuthRoute = NO_AUTH.some((p) => url.startsWith(p));

		if (status !== 401 || isNoAuthRoute || !originalRequest) {
			return Promise.reject(err);
		}

		const req = originalRequest as typeof originalRequest & {
			_retry?: boolean;
		};

		if (req._retry) {
			onUnauthorized?.();
			return Promise.reject(err);
		}

		req._retry = true;

		if (isRefreshing) {
			return new Promise((resolve, reject) => {
				enqueueRefresh((token) => {
					if (!token) {
						reject(err);
						return;
					}
					req.headers = req.headers ?? {};
					req.headers.Authorization = `Bearer ${token}`;
					resolve(axiosInstance(req));
				});
			});
		}

		isRefreshing = true;

		try {
			const newAccess = await refreshAccessToken();
			resolveQueue(newAccess);

			req.headers = req.headers ?? {};
			req.headers.Authorization = `Bearer ${newAccess}`;
			return await axiosInstance(req);
		} catch {
			resolveQueue(null);
			onUnauthorized?.();
			return Promise.reject(err);
		} finally {
			isRefreshing = false;
		}
	},
);


export const getMediaRoot = () => {
	const b = String(axiosInstance.defaults.baseURL || "").replace(/\/$/, "");
	return b.endsWith("/api") ? b.slice(0, -4) : b;
};

export default axiosInstance;
