import * as React from "react";

import type { Article } from "../types/article";
import { apiUrl } from "../services/api";

type ApiArticle = Omit<Article, "publishedAt" | "createdAt" | "updatedAt"> & {
	publishedAt: string;
	createdAt: string;
	updatedAt: string;
};

type CachedArticlesPayload = {
	v: 1;
	savedAt: string;
	articles: ApiArticle[];
};

function toDate(value: string): Date {
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? new Date(0) : date;
}

function normalizeApiArticle(a: ApiArticle): Article {
	return {
		...a,
		publishedAt: toDate(a.publishedAt),
		createdAt: toDate(a.createdAt),
		updatedAt: toDate(a.updatedAt),
	};
}

function serializeArticle(a: Article): ApiArticle {
	return {
		...a,
		publishedAt: a.publishedAt.toISOString(),
		createdAt: a.createdAt.toISOString(),
		updatedAt: a.updatedAt.toISOString(),
	};
}

function getCacheKey(key: string): string {
	return `ai-news:articles:${key}`;
}

function readCachedArticles(storageKey: string): Article[] | null {
	try {
		const raw = localStorage.getItem(storageKey);
		if (!raw) return null;
		const parsed: unknown = JSON.parse(raw);
		if (!parsed || typeof parsed !== "object") return null;
		const payload = parsed as CachedArticlesPayload;
		if (payload.v !== 1) return null;
		if (!Array.isArray(payload.articles)) return null;
		return payload.articles.map(normalizeApiArticle);
	} catch {
		return null;
	}
}

function writeCachedArticles(storageKey: string, articles: Article[]) {
	try {
		const payload: CachedArticlesPayload = {
			v: 1,
			savedAt: new Date().toISOString(),
			articles: articles.map(serializeArticle),
		};
		localStorage.setItem(storageKey, JSON.stringify(payload));
	} catch {
		// Ignore quota/security errors.
	}
}

export type UseInfiniteArticlesParams = {
	pageSize?: number;
	category?: string;
	sentiment?: string;
	source?: string;
	search?: string;
};

export type UseInfiniteArticlesResult = {
	articles: Article[];
	loadingInitial: boolean;
	loadingMore: boolean;
	error: string | null;
	hasMore: boolean;
	loadMore: () => void;
	refetch: () => void;
};

function buildQuery(params: {
	limit: number;
	offset: number;
	category?: string;
	sentiment?: string;
	source?: string;
	search?: string;
}): string {
	const sp = new URLSearchParams();
	sp.set("limit", String(params.limit));
	sp.set("offset", String(params.offset));
	if (params.category) sp.set("category", params.category);
	if (params.sentiment) sp.set("sentiment", params.sentiment);
	if (params.source) sp.set("source", params.source);
	if (params.search) sp.set("search", params.search);
	const qs = sp.toString();
	return qs ? `?${qs}` : "";
}

export function useInfiniteArticles(params: UseInfiniteArticlesParams): UseInfiniteArticlesResult {
	const pageSize = params.pageSize ?? 20;

	const [articles, setArticles] = React.useState<Article[]>([]);
	const [loadingInitial, setLoadingInitial] = React.useState<boolean>(true);
	const [loadingMore, setLoadingMore] = React.useState<boolean>(false);
	const [error, setError] = React.useState<string | null>(null);
	const [hasMore, setHasMore] = React.useState<boolean>(true);
	const [reloadToken, setReloadToken] = React.useState(0);

	const offsetRef = React.useRef<number>(0);
	const controllerRef = React.useRef<AbortController | null>(null);

	const key = React.useMemo(
		() =>
			JSON.stringify({
				category: params.category ?? null,
				source: params.source ?? null,
				sentiment: params.sentiment ?? null,
				search: params.search ?? null,
				pageSize,
			}),
		[params.category, params.source, params.sentiment, params.search, pageSize]
	);

	const storageKey = React.useMemo(() => getCacheKey(key), [key]);

	const runFetch = React.useCallback(
		async ({ offset, replace }: { offset: number; replace: boolean }) => {
			controllerRef.current?.abort();
			const controller = new AbortController();
			controllerRef.current = controller;

			setError(null);
			if (replace) setLoadingInitial(true);
			else setLoadingMore(true);

			try {
				const query = buildQuery({
					limit: pageSize,
					offset,
					category: params.category,
					source: params.source,
					sentiment: params.sentiment,
					search: params.search,
				});

				const response = await fetch(apiUrl(`/articles${query}`), {
					signal: controller.signal,
				});

				if (!response.ok) {
					throw new Error(`Request failed: ${response.status} ${response.statusText}`);
				}

				const json: unknown = await response.json();
				if (!Array.isArray(json)) {
					throw new Error("Unexpected API response (expected an array)");
				}

				const normalized = (json as ApiArticle[]).map(normalizeApiArticle);
				setHasMore(normalized.length === pageSize);

				if (replace) {
					offsetRef.current = offset;
					setArticles(normalized);
				} else {
					offsetRef.current = offset;
					setArticles((prev) => {
						if (prev.length === 0) return normalized;
						const seen = new Set(prev.map((a) => a.id));
						const next = [...prev];
						for (const a of normalized) {
							if (!seen.has(a.id)) {
								seen.add(a.id);
								next.push(a);
							}
						}
						return next;
					});
				}
			} catch (err) {
				if (controller.signal.aborted) return;

				// Offline/failed fetch: fall back to the last cached snapshot for this key.
				const cached = readCachedArticles(storageKey);
				if (cached && cached.length > 0) {
					if (replace) {
						offsetRef.current = 0;
						setArticles(cached);
					} else {
						setArticles((prev) => (prev.length > 0 ? prev : cached));
					}
					setHasMore(false);
					setError(null);
					return;
				}

				const message = err instanceof Error ? err.message : "Unknown error";
				setError(message);
				if (replace) {
					setArticles([]);
					setHasMore(true);
				}
			} finally {
				if (replace) setLoadingInitial(false);
				else setLoadingMore(false);
			}
		},
		[pageSize, params.category, params.search, params.sentiment, params.source, storageKey]
	);

	React.useEffect(() => {
		offsetRef.current = 0;
		setArticles([]);
		setHasMore(true);
		setLoadingMore(false);
		setError(null);
		// Start initial load on key change
		runFetch({ offset: 0, replace: true });
		return () => {
			controllerRef.current?.abort();
		};
	}, [key, reloadToken, runFetch]);

	React.useEffect(() => {
		if (articles.length === 0) return;
		if (loadingInitial || loadingMore) return;
		if (error) return;
		writeCachedArticles(storageKey, articles);
	}, [articles, error, loadingInitial, loadingMore, storageKey]);

	const loadMore = React.useCallback(() => {
		if (loadingInitial || loadingMore) return;
		if (!hasMore) return;

		const nextOffset = offsetRef.current + pageSize;
		runFetch({ offset: nextOffset, replace: false });
	}, [hasMore, loadingInitial, loadingMore, pageSize, runFetch]);

	const refetch = React.useCallback(() => {
		setReloadToken((v) => v + 1);
	}, []);

	return { articles, loadingInitial, loadingMore, error, hasMore, loadMore, refetch };
}
