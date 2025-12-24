/* Simple PWA service worker (app shell + runtime caching).
   Note: In dev, service workers can be tricky; test via a production build/preview.
*/

const CACHE_VERSION = "v1";
const APP_CACHE = `ai-news-app-${CACHE_VERSION}`;
const API_CACHE = `ai-news-api-${CACHE_VERSION}`;

const APP_SHELL = ["/", "/index.html", "/manifest.webmanifest", "/pwa-icon.svg"]; 

self.addEventListener("install", (event) => {
	event.waitUntil(
		caches
			.open(APP_CACHE)
			.then((cache) => cache.addAll(APP_SHELL))
			.then(() => self.skipWaiting())
	);
});

self.addEventListener("activate", (event) => {
	event.waitUntil(
		(async () => {
			const keys = await caches.keys();
			await Promise.all(
				keys
					.filter((k) => k.startsWith("ai-news-") && ![APP_CACHE, API_CACHE].includes(k))
					.map((k) => caches.delete(k))
			);
			await self.clients.claim();
		})()
	);
});

function isApiRequest(url) {
	// Same-origin production path (if proxied) OR localhost dev API.
	return url.pathname.startsWith("/articles") || url.href.includes(":5050/articles");
}

self.addEventListener("fetch", (event) => {
	const req = event.request;
	if (req.method !== "GET") return;

	const url = new URL(req.url);

	// Navigation: try network, fallback to cached shell.
	if (req.mode === "navigate") {
		event.respondWith(
			fetch(req).catch(() => caches.match("/index.html").then((r) => r || caches.match("/")))
		);
		return;
	}

	// API: network-first (so data stays fresh), fallback to cache.
	if (isApiRequest(url)) {
		event.respondWith(
			(async () => {
				const cache = await caches.open(API_CACHE);
				try {
					const fresh = await fetch(req);
					if (fresh && fresh.ok) cache.put(req, fresh.clone());
					return fresh;
				} catch {
					const cached = await cache.match(req);
					if (cached) return cached;
					throw new Error("offline");
				}
			})()
		);
		return;
	}

	// Static assets: cache-first.
	if (url.origin === self.location.origin) {
		event.respondWith(
			(async () => {
				const cached = await caches.match(req);
				if (cached) return cached;
				const res = await fetch(req);
				const cache = await caches.open(APP_CACHE);
				if (res && res.ok) cache.put(req, res.clone());
				return res;
			})()
		);
	}
});
