import * as React from "react";

import type { Article } from "../types/article";
import { apiUrl } from "../services/api";

type ApiArticle = Omit<Article, "publishedAt" | "createdAt" | "updatedAt"> & {
	publishedAt: string;
	createdAt: string;
	updatedAt: string;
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


export type UseArticlesParams = {
	limit?: number;
	offset?: number;
	category?: string;
	sentiment?: string;
	source?: string;
	search?: string;
};

export type UseArticlesResult = {
	articles: Article[];
	loading: boolean;
	error: string | null;
	refetch: () => void;
};

function buildQuery(params: UseArticlesParams | undefined): string {
	if (!params) return "";

	const search = new URLSearchParams();
	if (typeof params.limit === "number") search.set("limit", String(params.limit));
	if (typeof params.offset === "number") search.set("offset", String(params.offset));
	if (params.category) search.set("category", params.category);
	if (params.sentiment) search.set("sentiment", params.sentiment);
	if (params.source) search.set("source", params.source);
	if (params.search) search.set("search", params.search);

	const qs = search.toString();
	return qs ? `?${qs}` : "";
}

export function useArticles(params?: UseArticlesParams): UseArticlesResult {
	const [articles, setArticles] = React.useState<Article[]>([]);
	const [loading, setLoading] = React.useState<boolean>(true);
	const [error, setError] = React.useState<string | null>(null);
	const [reloadToken, setReloadToken] = React.useState(0);

	const queryString = React.useMemo(() => buildQuery(params), [
		params?.limit,
		params?.offset,
		params?.category,
		params?.sentiment,
		params?.source,
		params?.search,
	]);

	const refetch = React.useCallback(() => {
		setReloadToken((v) => v + 1);
	}, []);

	React.useEffect(() => {
		let isMounted = true;
		const controller = new AbortController();

		async function run() {
			setLoading(true);
			setError(null);
			try {
				const response = await fetch(apiUrl(`/articles${queryString}`), {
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
				if (isMounted) setArticles(normalized);
			} catch (err) {
				if (!isMounted) return;
				if (controller.signal.aborted) return;

				const message = err instanceof Error ? err.message : "Unknown error";
				setError(message);
				setArticles([]);
			} finally {
				if (isMounted) setLoading(false);
			}
		}

		run();

		return () => {
			isMounted = false;
			controller.abort();
		};
	}, [queryString, reloadToken]);

	return { articles, loading, error, refetch };
}

