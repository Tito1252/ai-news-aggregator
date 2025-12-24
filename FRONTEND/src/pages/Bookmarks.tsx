import * as React from "react";

import { ArticleCard } from "../components/features/ArticleCard";
import { ArticlePreviewModal } from "../components/features/ArticlePreviewModal";
import { useBookmarks } from "../context/BookmarkContext";
import { apiUrl } from "../services/api";
import type { Article } from "../types/article";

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

export default function BookmarksPage() {
	const { bookmarkedIds } = useBookmarks();
	const [articles, setArticles] = React.useState<Article[]>([]);
	const [loading, setLoading] = React.useState(false);
	const [error, setError] = React.useState<string | null>(null);
	const [previewOpen, setPreviewOpen] = React.useState(false);
	const [previewArticle, setPreviewArticle] = React.useState<Article | null>(null);

	const openPreview = React.useCallback((article: Article) => {
		setPreviewArticle(article);
		setPreviewOpen(true);
	}, []);

	const closePreview = React.useCallback(() => {
		setPreviewOpen(false);
	}, []);

	React.useEffect(() => {
		let isMounted = true;
		const controller = new AbortController();

		async function run() {
			setError(null);
			if (bookmarkedIds.length === 0) {
				setArticles([]);
				return;
			}

			setLoading(true);
			try {
				const responses = await Promise.all(
					bookmarkedIds.map((id) =>
						fetch(apiUrl(`/articles/${id}`), { signal: controller.signal })
					)
				);

				for (const resp of responses) {
					if (!resp.ok) throw new Error(`Request failed: ${resp.status} ${resp.statusText}`);
				}

				const jsons = (await Promise.all(responses.map((r) => r.json()))) as ApiArticle[];
				const normalized = jsons.map(normalizeApiArticle);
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
	}, [bookmarkedIds.join("|")]);

	return (
		<div className="min-h-screen" style={{ background: "var(--color-bg)", color: "var(--color-text)" }}>
			<div className="p-[var(--space-xl)]">
				<h2 className="text-2xl font-bold">Bookmarks</h2>
				<p className="mt-[var(--space-sm)]" style={{ color: "var(--color-text-muted)" }}>
					Saved articles
				</p>

				{bookmarkedIds.length === 0 ? (
					<div
						className="mt-[var(--space-xl)]"
						style={{
							border: "1px solid",
							borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
							borderRadius: "calc(var(--space-md) + var(--space-xs))",
							padding: "var(--space-lg)",
							background:
								"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
							color: "var(--color-text-muted)",
						}}
					>
						No saved articles yet.
					</div>
				) : null}

				{error ? (
					<div
						className="mt-[var(--space-xl)]"
						style={{
							border: "1px solid",
							borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
							borderRadius: "calc(var(--space-md) + var(--space-xs))",
							padding: "var(--space-lg)",
							background:
								"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
						}}
						role="alert"
					>
						<div className="text-lg font-bold">Couldn’t load bookmarks</div>
						<div className="mt-[var(--space-sm)]" style={{ color: "var(--color-text-muted)" }}>
							{error}
						</div>
					</div>
				) : null}

				{loading ? (
					<div className="mt-[var(--space-xl)]" style={{ color: "var(--color-text-muted)" }}>
						Loading bookmarks…
					</div>
				) : null}

				{!loading && !error && articles.length > 0 ? (
					<section
						className="mt-[var(--space-xl)] grid gap-[var(--space-lg)] grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
						aria-label="Bookmarked articles"
					>
						{articles.map((article) => (
							<ArticleCard
								key={article.id}
								article={article}
								onOpen={openPreview}
							/>
						))}
					</section>
				) : null}

				<ArticlePreviewModal open={previewOpen} article={previewArticle} onClose={closePreview} />
			</div>
		</div>
	);
}

