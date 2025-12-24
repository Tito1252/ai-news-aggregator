import * as React from "react";

import type { Article } from "../../types/article";

export type ArticlePreviewModalProps = {
	open: boolean;
	article: Article | null;
	onClose: () => void;
};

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

function contentPreview(content: string | null | undefined): string {
	const text = (content ?? "").trim();
	if (!text) return "No content preview available.";
	const max = 700;
	return text.length > max ? `${text.slice(0, max).trim()}…` : text;
}

export function ArticlePreviewModal({ open, article, onClose }: ArticlePreviewModalProps) {
	const [rendered, setRendered] = React.useState(open);
	const [visible, setVisible] = React.useState(false);
	const closeButtonRef = React.useRef<HTMLButtonElement | null>(null);

	React.useEffect(() => {
		if (open) {
			setRendered(true);
			const id = window.requestAnimationFrame(() => setVisible(true));
			return () => window.cancelAnimationFrame(id);
		}

		setVisible(false);
		const timeout = window.setTimeout(() => setRendered(false), 180);
		return () => window.clearTimeout(timeout);
	}, [open]);

	React.useEffect(() => {
		if (!open) return;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.body.style.overflow = prevOverflow;
		};
	}, [open]);

	React.useEffect(() => {
		if (!open) return;

		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") {
				e.preventDefault();
				onClose();
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [open, onClose]);

	React.useEffect(() => {
		if (!open) return;
		closeButtonRef.current?.focus();
	}, [open]);

	if (!rendered) return null;

	const titleId = "article-preview-title";
	const meta = article
		? `${article.source ?? ""}${article.publishedAt ? ` • ${formatPublishedDate(article.publishedAt)}` : ""}`
		: "";

	return (
		<div
			className={`ai-modal-overlay${visible ? " ai-modal-overlay--open" : ""}`}
			onClick={onClose}
			role="presentation"
		>
			<div
				className={`ai-modal-dialog${visible ? " ai-modal-dialog--open" : ""}`}
				onClick={(e) => e.stopPropagation()}
				role="dialog"
				aria-modal="true"
				aria-labelledby={titleId}
			>
				<header
					style={{
						display: "flex",
						alignItems: "flex-start",
						justifyContent: "space-between",
						gap: "var(--space-md)",
					}}
				>
					<div style={{ display: "flex", flexDirection: "column", gap: "var(--space-sm)", minWidth: 0 }}>
						<div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", flexWrap: "wrap" }}>
							{article?.category ? (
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
							) : null}

							<span
								aria-label={article?.sentiment ? `Sentiment: ${article.sentiment}` : "Sentiment: neutral"}
								title={article?.sentiment ? `Sentiment: ${article.sentiment}` : "Sentiment: neutral"}
								style={{
									width: "var(--space-sm)",
									height: "var(--space-sm)",
									borderRadius: "999px",
									background: sentimentToToken(article?.sentiment),
									boxShadow:
										"0 0 0 1px color-mix(in srgb, var(--color-border) 70%, transparent) inset",
								}}
							/>

							{meta ? (
								<span style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>{meta}</span>
							) : null}
						</div>

						<h2
							id={titleId}
							style={{
								margin: 0,
								fontSize: "1.35rem",
								fontWeight: 800,
								lineHeight: 1.2,
								overflow: "hidden",
								textOverflow: "ellipsis",
								display: "-webkit-box",
								WebkitLineClamp: 2,
								WebkitBoxOrient: "vertical" as const,
							}}
						>
							{article?.title ?? ""}
						</h2>
					</div>

					<button
						ref={closeButtonRef}
						type="button"
						onClick={onClose}
						aria-label="Close preview"
						style={{
							appearance: "none",
							border: "1px solid",
							borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
							background:
								"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
							color: "var(--color-text)",
							borderRadius: "999px",
							padding: "var(--space-xs) var(--space-sm)",
							cursor: "pointer",
							lineHeight: 1,
							flex: "0 0 auto",
						}}
					>
						×
					</button>
				</header>

				<section style={{ marginTop: "var(--space-md)" }} aria-label="Summary">
					<div style={{ fontWeight: 800, marginBottom: "var(--space-xs)" }}>Summary</div>
					<div style={{ color: "var(--color-text-muted)", lineHeight: 1.65 }}>{article?.summary ?? ""}</div>
				</section>

				<section style={{ marginTop: "var(--space-lg)" }} aria-label="Content preview">
					<div style={{ fontWeight: 800, marginBottom: "var(--space-xs)" }}>Content preview</div>
					<div style={{ color: "var(--color-text-muted)", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
						{contentPreview(article?.content)}
					</div>
				</section>

				<div style={{ marginTop: "var(--space-xl)", display: "flex", justifyContent: "flex-end" }}>
					<button
						type="button"
						onClick={() => {
							if (!article?.url) return;
							window.open(article.url, "_blank", "noopener,noreferrer");
						}}
						disabled={!article?.url}
						style={{
							appearance: "none",
							border: "1px solid",
							borderColor: "color-mix(in srgb, var(--color-primary) 45%, transparent)",
							background:
								"linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 30%, transparent), color-mix(in srgb, var(--color-primary) 14%, transparent))",
							color: "var(--color-text)",
							borderRadius: "999px",
							padding: "var(--space-sm) var(--space-lg)",
							cursor: article?.url ? "pointer" : "not-allowed",
							fontWeight: 700,
							opacity: article?.url ? 1 : 0.6,
						}}
					>
						Read Full Article
					</button>
				</div>
			</div>
		</div>
	);
}
