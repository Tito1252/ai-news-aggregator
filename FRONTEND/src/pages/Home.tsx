import * as React from "react";
import { useSearchParams } from "react-router-dom";

import { ArticleCard } from "../components/features/ArticleCard";
import { ArticleCardSkeleton } from "../components/features/ArticleCardSkeleton";
import { FilterPanel, type SentimentFilter } from "../components/features/FilterPanel";
import { ErrorState } from "../components/common/ErrorState";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { ArticlePreviewModal } from "../components/features/ArticlePreviewModal";
import { useInfiniteArticles } from "../hooks/useInfiniteArticles";
import { useLiveArticleUpdates } from "../hooks/useLiveArticleUpdates";
import type { Article } from "../types/article";

export default function Home() {
	const [searchParams, setSearchParams] = useSearchParams();
	const [previewOpen, setPreviewOpen] = React.useState(false);
	const [previewArticle, setPreviewArticle] = React.useState<Article | null>(null);

	const selectedCategory = searchParams.get("category") ?? "";
	const selectedSource = searchParams.get("source") ?? "";
	const searchQuery = (searchParams.get("search") ?? "").trim();
	const sentimentParam = (searchParams.get("sentiment") ?? "all").toLowerCase();
	const selectedSentiment =
		sentimentParam === "positive" || sentimentParam === "neutral" || sentimentParam === "negative"
			? (sentimentParam as SentimentFilter)
			: ("all" as const);

	const {
		articles,
		loadingInitial,
		loadingMore,
		error,
		hasMore,
		loadMore,
		refetch,
	} = useInfiniteArticles({
		pageSize: 20,
		category: selectedCategory || undefined,
		source: selectedSource || undefined,
		sentiment: selectedSentiment !== "all" ? selectedSentiment : undefined,
		search: searchQuery || undefined,
	});

	const since = articles.length > 0 ? articles[0].createdAt : null;
	const { pendingCount, clearPending } = useLiveArticleUpdates({
		since,
		category: selectedCategory || undefined,
		source: selectedSource || undefined,
		sentiment: selectedSentiment !== "all" ? selectedSentiment : undefined,
		search: searchQuery || undefined,
	});

	const [highlightIds, setHighlightIds] = React.useState<Set<string>>(() => new Set());
	const prevIdsRef = React.useRef<Set<string>>(new Set());
	const markNewOnNextLoadRef = React.useRef(false);
	const clearHighlightTimeoutRef = React.useRef<number | null>(null);

	React.useEffect(() => {
		return () => {
			if (clearHighlightTimeoutRef.current) {
				window.clearTimeout(clearHighlightTimeoutRef.current);
			}
		};
	}, []);

	React.useEffect(() => {
		if (!markNewOnNextLoadRef.current) return;
		if (loadingInitial) return;
		markNewOnNextLoadRef.current = false;

		const prev = prevIdsRef.current;
		const newIds = articles.filter((a) => !prev.has(a.id)).map((a) => a.id);
		setHighlightIds(new Set(newIds));

		if (clearHighlightTimeoutRef.current) window.clearTimeout(clearHighlightTimeoutRef.current);
		clearHighlightTimeoutRef.current = window.setTimeout(() => setHighlightIds(new Set()), 1400);
	}, [articles, loadingInitial]);

	const refreshToShowNew = React.useCallback(() => {
		prevIdsRef.current = new Set(articles.map((a) => a.id));
		markNewOnNextLoadRef.current = true;
		clearPending();
		refetch();
	}, [articles, clearPending, refetch]);

	const uniqueCategories = React.useMemo(() => {
		const set = new Set<string>();
		for (const a of articles) {
			if (a.category) set.add(a.category);
		}
		return Array.from(set);
	}, [articles]);

	const uniqueSources = React.useMemo(() => {
		const set = new Set<string>();
		for (const a of articles) {
			if (a.source) set.add(a.source);
		}
		return Array.from(set);
	}, [articles]);

	const setFilter = React.useCallback(
		(next: { category?: string; source?: string; sentiment?: SentimentFilter }) => {
			const sp = new URLSearchParams(searchParams);

			if (next.category !== undefined) {
				if (next.category) sp.set("category", next.category);
				else sp.delete("category");
			}
			if (next.source !== undefined) {
				if (next.source) sp.set("source", next.source);
				else sp.delete("source");
			}
			if (next.sentiment !== undefined) {
				if (next.sentiment && next.sentiment !== "all") sp.set("sentiment", next.sentiment);
				else sp.delete("sentiment");
			}

			setSearchParams(sp, { replace: true });
		},
		[searchParams, setSearchParams]
	);

	const clearFilters = React.useCallback(() => {
		const sp = new URLSearchParams(searchParams);
		sp.delete("category");
		sp.delete("source");
		sp.delete("sentiment");
		setSearchParams(sp, { replace: true });
	}, [searchParams, setSearchParams]);

	const clearSearch = React.useCallback(() => {
		const sp = new URLSearchParams(searchParams);
		sp.delete("search");
		setSearchParams(sp, { replace: true });
	}, [searchParams, setSearchParams]);

	const openPreview = React.useCallback((article: Article) => {
		setPreviewArticle(article);
		setPreviewOpen(true);
	}, []);

	const closePreview = React.useCallback(() => {
		setPreviewOpen(false);
	}, []);

	const [fadeIn, setFadeIn] = React.useState(false);
	React.useEffect(() => {
		if (loadingInitial) {
			setFadeIn(false);
			return;
		}
		const id = window.requestAnimationFrame(() => setFadeIn(true));
		return () => window.cancelAnimationFrame(id);
	}, [loadingInitial]);

	const sentinelRef = React.useRef<HTMLDivElement | null>(null);
	React.useEffect(() => {
		if (!hasMore) return;
		if (loadingInitial || loadingMore) return;
		const el = sentinelRef.current;
		if (!el) return;

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						loadMore();
						break;
					}
				}
			},
			{ root: null, rootMargin: "250px 0px", threshold: 0.01 }
		);

		observer.observe(el);
		return () => observer.disconnect();
	}, [hasMore, loadMore, loadingInitial, loadingMore]);

	return (
		<div className="min-h-screen" style={{ background: "var(--color-bg)", color: "var(--color-text)" }}>
			<div className="p-[var(--space-xl)]">
				<header className="mb-[var(--space-xl)]">
					<h1 className="text-3xl font-bold">AI News</h1>
					<p className="mt-[var(--space-sm)]" style={{ color: "var(--color-text-muted)" }}>
						Live feed from your backend
					</p>
				</header>

				<div
					style={{
						position: "sticky",
						top: 0,
						zIndex: 10,
						paddingBottom: "var(--space-md)",
						background: "color-mix(in srgb, var(--color-bg) 88%, transparent)",
						backdropFilter: "blur(10px)",
						WebkitBackdropFilter: "blur(10px)",
					}}
				>
					<FilterPanel
						categories={uniqueCategories}
						sources={uniqueSources}
						value={{ category: selectedCategory, source: selectedSource, sentiment: selectedSentiment }}
						onChange={(next) => setFilter(next)}
						onClear={clearFilters}
					/>

					{pendingCount > 0 ? (
						<div
							role="status"
							aria-live="polite"
							style={{
								marginTop: "var(--space-md)",
								border: "1px solid",
								borderColor: "color-mix(in srgb, var(--color-primary) 32%, transparent)",
								borderRadius: "calc(var(--space-md) + var(--space-xs))",
								background:
									"linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 18%, transparent), color-mix(in srgb, var(--color-surface) 86%, transparent))",
							}}
						>
							<button
								type="button"
								onClick={refreshToShowNew}
								style={{
									width: "100%",
									textAlign: "left",
									appearance: "none",
									border: 0,
									background: "transparent",
									color: "var(--color-text)",
									cursor: "pointer",
									padding: "var(--space-sm) var(--space-md)",
									fontWeight: 800,
								}}
								aria-label={`Refresh to show ${pendingCount} new articles`}
							>
								{pendingCount} new articles  Click to refresh
							</button>
						</div>
					) : null}
				</div>

				<div
					className="mb-[var(--space-md)]"
					style={{ display: "flex", flexDirection: "column", gap: "var(--space-sm)" }}
				>
					{!loadingInitial && !error ? (
						<div style={{ color: "var(--color-text-muted)" }}>{articles.length} results found</div>
					) : null}

					{searchQuery && !error ? (
						<div
							style={{
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: "var(--space-md)",
								flexWrap: "wrap",
								border: "1px solid",
								borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
								borderRadius: "calc(var(--space-md) + var(--space-xs))",
								padding: "var(--space-sm) var(--space-md)",
								background:
									"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
							}}
						>
							<div style={{ color: "var(--color-text-muted)" }}>
								Searching for: <span style={{ color: "var(--color-text)" }}>{searchQuery}</span>
							</div>
							<button
								type="button"
								onClick={clearSearch}
								style={{
									appearance: "none",
									border: "1px solid",
									borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
									background: "transparent",
									color: "var(--color-text)",
									borderRadius: "999px",
									padding: "var(--space-xs) var(--space-md)",
									cursor: "pointer",
									fontSize: "0.85rem",
								}}
							>
								Clear search
							</button>
						</div>
					) : null}

					<div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-sm)" }} aria-label="Active filters">
						{selectedCategory ? (
							<button
								type="button"
								onClick={() => setFilter({ category: "" })}
								style={{
									appearance: "none",
									border: "1px solid",
									borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
									background:
										"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
									color: "var(--color-text)",
									borderRadius: "999px",
									padding: "var(--space-xs) var(--space-md)",
									cursor: "pointer",
									fontSize: "0.85rem",
									display: "inline-flex",
									gap: "var(--space-sm)",
									alignItems: "center",
								}}
								aria-label={`Remove category filter: ${selectedCategory}`}
							>
								<span>Category: {selectedCategory}</span>
								<span aria-hidden="true">×</span>
							</button>
						) : null}

						{selectedSource ? (
							<button
								type="button"
								onClick={() => setFilter({ source: "" })}
								style={{
									appearance: "none",
									border: "1px solid",
									borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
									background:
										"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
									color: "var(--color-text)",
									borderRadius: "999px",
									padding: "var(--space-xs) var(--space-md)",
									cursor: "pointer",
									fontSize: "0.85rem",
									display: "inline-flex",
									gap: "var(--space-sm)",
									alignItems: "center",
								}}
								aria-label={`Remove source filter: ${selectedSource}`}
							>
								<span>Source: {selectedSource}</span>
								<span aria-hidden="true">×</span>
							</button>
						) : null}

						{selectedSentiment !== "all" ? (
							<button
								type="button"
								onClick={() => setFilter({ sentiment: "all" })}
								style={{
									appearance: "none",
									border: "1px solid",
									borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
									background:
										"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
									color: "var(--color-text)",
									borderRadius: "999px",
									padding: "var(--space-xs) var(--space-md)",
									cursor: "pointer",
									fontSize: "0.85rem",
									display: "inline-flex",
									gap: "var(--space-sm)",
									alignItems: "center",
								}}
								aria-label={`Remove sentiment filter: ${selectedSentiment}`}
							>
								<span>Sentiment: {selectedSentiment}</span>
								<span aria-hidden="true">×</span>
							</button>
						) : null}
					</div>
				</div>

				{error ? (
					<div
						style={{
							display: "flex",
							justifyContent: "center",
							alignItems: "center",
							minHeight: "50vh",
							padding: "var(--space-2xl) 0",
						}}
					>
						<ErrorState error={error} onRetry={refetch} />
					</div>
				) : (
					<>
						{loadingInitial ? (
							<section
								className="grid gap-[var(--space-lg)] grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
								aria-label="Loading articles"
							>
								{Array.from({ length: 9 }).map((_, idx) => (
									<ArticleCardSkeleton key={`sk-${idx}`} />
								))}
							</section>
						) : (
							<section
								className={`grid gap-[var(--space-lg)] grid-cols-1 md:grid-cols-2 xl:grid-cols-3 ai-fade${
									fadeIn ? " ai-fade--in" : ""
								}`}
								aria-label="Articles"
							>
								{articles.map((article) => (
									<ArticleCard
										key={article.id}
										article={article}
										onOpen={openPreview}
										className={highlightIds.has(article.id) ? "ai-new-item" : undefined}
									/>
								))}
							</section>
						)}

						{!loadingInitial && hasMore ? <div ref={sentinelRef} style={{ height: 1 }} /> : null}
						{loadingMore ? (
							<div
								style={{
									display: "flex",
									justifyContent: "center",
									padding: "var(--space-lg) 0",
								}}
							>
								<LoadingSpinner label="Loading more..." />
							</div>
						) : null}
					</>
				)}

				{!loadingInitial && !error && articles.length === 0 ? (
					<div className="mt-[var(--space-xl)]" style={{ color: "var(--color-text-muted)" }}>
						No articles yet. Try running the fetch job or seed.
					</div>
				) : null}

				<ArticlePreviewModal open={previewOpen} article={previewArticle} onClose={closePreview} />
			</div>
		</div>
	);
}

