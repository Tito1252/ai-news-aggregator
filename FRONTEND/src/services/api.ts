function stripTrailingSlash(value: string): string {
	return value.endsWith("/") ? value.slice(0, -1) : value;
}

export const API_BASE_URL = stripTrailingSlash(
	(import.meta as any).env?.VITE_API_URL ? String((import.meta as any).env.VITE_API_URL) : "http://localhost:5050"
);

export function apiUrl(path: string): string {
	if (!path.startsWith("/")) path = `/${path}`;
	return `${API_BASE_URL}${path}`;
}

export function wsBaseUrl(): string {
	// If API_BASE_URL is https -> wss, http -> ws
	try {
		const u = new URL(API_BASE_URL);
		u.protocol = u.protocol === "https:" ? "wss:" : "ws:";
		return u.toString().replace(/\/$/g, "");
	} catch {
		return "ws://localhost:5050";
	}
}

