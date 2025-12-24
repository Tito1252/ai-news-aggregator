import * as React from "react";
import { useNavigate, useParams } from "react-router-dom";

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

function formatPublishedDate(value: Article["publishedAt"]): string {
	const date = value instanceof Date ? value : new Date(value);
	if (Number.isNaN(date.getTime())) return "";
	return new Intl.DateTimeFormat(undefined, {
		year: "numeric",
		month: "short",
		day: "2-digit",
	}).format(date);
}

function sentimentToToken(sentiment: string | null | undefined): string {
	switch ((sentiment ?? "").toLowerCase()) {
		case "positive":
			return "var(--color-positive)";
		case "negative":
			return "var(--color-negative)";
		case "neutral":
		default:
			return "var(--color-neutral)";
	}
}

export default function ArticlePage() {
	const navigate = useNavigate();
	const { id } = useParams();
	const [article, setArticle] = React.useState<Article | null>(null);
	const [loading, setLoading] = React.useState(true);
	const [error, setError] = React.useState<string | null>(null);

	React.useEffect(() => {
		let isMounted = true;
		const controller = new AbortController();

		async function run() {
			if (!id) {
				setError("Missing article id");
				setLoading(false);
				return;
			}

			setLoading(true);
			setError(null);
			try {
				const response = await fetch(apiUrl(`/articles/${id}`), {
					signal: controller.signal,
				});
				if (!response.ok) {
					throw new Error(`Request failed: ${response.status} ${response.statusText}`);
				}

				const json: unknown = await response.json();
				if (!json || typeof json !== "object") {
					throw new Error("Unexpected API response");
				}

				const normalized = normalizeApiArticle(json as ApiArticle);
				if (isMounted) setArticle(normalized);
			} catch (err) {
				if (!isMounted) return;
				if (controller.signal.aborted) return;

				const message = err instanceof Error ? err.message : "Unknown error";
				setError(message);
				setArticle(null);
			} finally {
				if (isMounted) setLoading(false);
			}
		}

		run();
		return () => {
			isMounted = false;
			controller.abort();
		};
	}, [id]);

	return (
		<div className="min-h-screen" style={{ background: "var(--color-bg)", color: "var(--color-text)" }}>
			<div className="p-[var(--space-xl)]" style={{ maxWidth: "72rem", margin: "0 auto" }}>
				<button
					type="button"
					onClick={() => navigate(-1)}
					style={{
						appearance: "none",
						border: "1px solid",
						borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
						background:
							"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
						color: "var(--color-text)",
						borderRadius: "999px",
						padding: "var(--space-sm) var(--space-md)",
						cursor: "pointer",
						display: "inline-flex",
						alignItems: "center",
						gap: "var(--space-sm)",
					}}
				>
					<span aria-hidden="true">←</span>
					Back
				</button>

				{loading ? (
					<div className="mt-[var(--space-xl)]" style={{ color: "var(--color-text-muted)" }}>
						Loading article…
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
								"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 90%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
						}}
						role="alert"
					>
						<div className="text-lg font-bold">Couldn’t load article</div>
						<div className="mt-[var(--space-sm)]" style={{ color: "var(--color-text-muted)" }}>
							{error}
						</div>
					</div>
				) : null}

				{!loading && !error && article ? (
					<article className="mt-[var(--space-xl)]" style={{ display: "flex", flexDirection: "column" }}>
						<header style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
							<div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", flexWrap: "wrap" }}>
								<span
									style={{
										display: "inline-flex",
										alignItems: "center",
										padding: "var(--space-xs) var(--space-sm)",
										borderRadius: "999px",
										fontSize: "0.75rem",
										lineHeight: 1,
										fontWeight: 700,
										letterSpacing: "0.02em",
										color: "var(--color-text)",
										background:
											"linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 35%, transparent), color-mix(in srgb, var(--color-primary) 18%, transparent))",
										border: "1px solid",
										borderColor: "color-mix(in srgb, var(--color-primary) 55%, transparent)",
									}}
								>
									{article.category}
								</span>

								<span
									aria-label={article.sentiment ? `Sentiment: ${article.sentiment}` : "Sentiment: neutral"}
									title={article.sentiment ? `Sentiment: ${article.sentiment}` : "Sentiment: neutral"}
									style={{
										width: "var(--space-sm)",
										height: "var(--space-sm)",
										borderRadius: "999px",
										background: sentimentToToken(article.sentiment),
										boxShadow:
											"0 0 0 1px color-mix(in srgb, var(--color-border) 70%, transparent) inset",
									}}
								/>

								<span style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>
									{article.source} • {formatPublishedDate(article.publishedAt)}
								</span>
							</div>

							<h1 className="text-3xl font-bold" style={{ lineHeight: 1.15 }}>
								{article.title}
							</h1>
						</header>

						<section className="mt-[var(--space-lg)]" aria-label="Summary">
							<div
								style={{
									border: "1px solid",
									borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
									borderRadius: "calc(var(--space-md) + var(--space-xs))",
									padding: "var(--space-lg)",
									background:
										"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 88%, transparent), color-mix(in srgb, var(--color-surface) 76%, transparent))",
								}}
							>
								<div className="text-lg font-bold">Summary</div>
								<p className="mt-[var(--space-sm)]" style={{ color: "var(--color-text-muted)", lineHeight: 1.6 }}>
									{article.summary}
								</p>
							</div>
						</section>

						<section className="mt-[var(--space-lg)]" aria-label="Content preview">
							<div
								style={{
									border: "1px solid",
									borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
									borderRadius: "calc(var(--space-md) + var(--space-xs))",
									padding: "var(--space-lg)",
									background:
										"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 88%, transparent), color-mix(in srgb, var(--color-surface) 76%, transparent))",
								}}
							>
								<div className="text-lg font-bold">Content preview</div>
								<p className="mt-[var(--space-sm)]" style={{ color: "var(--color-text-muted)", lineHeight: 1.7 }}>
									{article.content || "No content preview available."}
								</p>
							</div>
						</section>

						<div className="mt-[var(--space-xl)]">
							<button
								type="button"
								onClick={() => window.open(article.url, "_blank", "noopener,noreferrer")}
								style={{
									appearance: "none",
									border: "1px solid",
									borderColor: "color-mix(in srgb, var(--color-primary) 45%, transparent)",
									background:
										"linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 30%, transparent), color-mix(in srgb, var(--color-primary) 14%, transparent))",
									color: "var(--color-text)",
									borderRadius: "999px",
									padding: "var(--space-sm) var(--space-lg)",
									cursor: "pointer",
									fontWeight: 700,
								}}
							>
								Read Full Article
							</button>
						</div>
					</article>
				) : null}
			</div>
		</div>
	);
}

