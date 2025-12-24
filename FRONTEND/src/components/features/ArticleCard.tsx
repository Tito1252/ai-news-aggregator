import * as React from "react";

import type { Article } from "../../types/article";
import { useBookmarks } from "../../context/BookmarkContext";

export interface ArticleCardProps {
	article: Article;
	onOpen?: (article: Article) => void;
	className?: string;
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

function normalizeCategoryToVarName(category: string): string {
	return category
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/(^-|-$)/g, "");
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

export function ArticleCard({
	article,
	onOpen,
	className,
}: ArticleCardProps) {
	const { addBookmark, removeBookmark, isBookmarked } = useBookmarks();
	const bookmarked = isBookmarked(article.id);
	const [shareOpen, setShareOpen] = React.useState(false);
	const [copied, setCopied] = React.useState(false);
	const shareWrapRef = React.useRef<HTMLDivElement | null>(null);
	const copyTimeoutRef = React.useRef<number | null>(null);
	const categoryVar = normalizeCategoryToVarName(article.category || "");
	const categoryColor = categoryVar
		? `var(--category-${categoryVar}, var(--color-primary))`
		: "var(--color-primary)";
	const published = formatPublishedDate(article.publishedAt);
	const sentimentColor = sentimentToToken(article.sentiment);

	const handleToggleBookmark = (event: React.MouseEvent<HTMLButtonElement>) => {
		event.preventDefault();
		event.stopPropagation();
		if (bookmarked) removeBookmark(article.id);
		else addBookmark(article.id);
	};

	React.useEffect(() => {
		if (!shareOpen) return;
		const onPointerDown = (e: MouseEvent | PointerEvent) => {
			const wrap = shareWrapRef.current;
			if (!wrap) return;
			if (wrap.contains(e.target as Node)) return;
			setShareOpen(false);
		};
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") {
				e.preventDefault();
				setShareOpen(false);
			}
		};
		window.addEventListener("pointerdown", onPointerDown);
		window.addEventListener("keydown", onKeyDown);
		return () => {
			window.removeEventListener("pointerdown", onPointerDown);
			window.removeEventListener("keydown", onKeyDown);
		};
	}, [shareOpen]);

	React.useEffect(() => {
		return () => {
			if (copyTimeoutRef.current) window.clearTimeout(copyTimeoutRef.current);
		};
	}, []);

	const shareTitle = (article.title ?? "").trim();
	const shareUrl = (article.url ?? "").trim();
	const canShare = Boolean(shareUrl);
	const encodedTitle = encodeURIComponent(shareTitle);
	const encodedUrl = encodeURIComponent(shareUrl);
	const twitterShare = `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
	const linkedInShare = `https://www.linkedin.com/shareArticle?mini=true&url=${encodedUrl}&title=${encodedTitle}`;
	const redditShare = `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`;

	const handleCopyLink = async (event: React.MouseEvent<HTMLButtonElement>) => {
		event.preventDefault();
		event.stopPropagation();
		if (!canShare) return;

		try {
			if (navigator.clipboard?.writeText) {
				await navigator.clipboard.writeText(shareUrl);
			} else {
				const textarea = document.createElement("textarea");
				textarea.value = shareUrl;
				textarea.style.position = "fixed";
				textarea.style.opacity = "0";
				document.body.appendChild(textarea);
				textarea.focus();
				textarea.select();
				document.execCommand("copy");
				document.body.removeChild(textarea);
			}
			setCopied(true);
			setShareOpen(false);
			if (copyTimeoutRef.current) window.clearTimeout(copyTimeoutRef.current);
			copyTimeoutRef.current = window.setTimeout(() => setCopied(false), 1200);
		} catch {
			setCopied(false);
		}
	};

	const handleOpenShareMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
		event.preventDefault();
		event.stopPropagation();
		setShareOpen((v) => !v);
	};

	const openShareWindow = (event: React.MouseEvent<HTMLAnchorElement>, url: string) => {
		event.preventDefault();
		event.stopPropagation();
		if (!canShare) return;
		window.open(url, "_blank", "noopener,noreferrer");
		setShareOpen(false);
	};

	const handleTitleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
		event.preventDefault();
		onOpen?.(article);
	};

	const handleOpen = () => {
		onOpen?.(article);
	};

	return (
		<article
			className={className}
			style={
				{
					cursor: onOpen ? "pointer" : "default",
					position: "relative",
					borderRadius: "calc(var(--space-md) + var(--space-xs))",
					padding: "var(--space-lg)",
					background:
						"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 88%, transparent), color-mix(in srgb, var(--color-surface) 76%, transparent))",
					border: "1px solid transparent",
					backgroundClip: "padding-box",
					boxShadow:
						"0 0 0 1px color-mix(in srgb, var(--color-border) 70%, transparent) inset",
					backdropFilter: "blur(18px)",
					WebkitBackdropFilter: "blur(18px)",
					transition:
						"transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease",
					display: "flex",
					flexDirection: "column",
					gap: "var(--space-md)",
					minWidth: 0,
					transform: "translateZ(0)",
				}
			}
			onClick={onOpen ? handleOpen : undefined}
			onKeyDown={(e) => {
				if (!onOpen) return;
				if (e.key === "Enter" || e.key === " ") {
					e.preventDefault();
					handleOpen();
				}
			}}
			tabIndex={onOpen ? 0 : -1}
			role={onOpen ? "link" : undefined}
			onMouseEnter={(e) => {
				(e.currentTarget as HTMLElement).style.transform =
					"translateY(calc(var(--space-2xs) * -1)) scale(1.02)";
				(e.currentTarget as HTMLElement).style.boxShadow =
					"0 0 0 1px color-mix(in srgb, var(--color-primary) 28%, transparent) inset";
			}}
			onMouseLeave={(e) => {
				(e.currentTarget as HTMLElement).style.transform = "translateZ(0)";
				(e.currentTarget as HTMLElement).style.boxShadow =
					"0 0 0 1px color-mix(in srgb, var(--color-border) 70%, transparent) inset";
			}}
		>
			{/* Top row: category + actions */}
			<div
				style={{
					display: "flex",
					alignItems: "flex-start",
					justifyContent: "space-between",
					gap: "var(--space-md)",
					minWidth: 0,
				}}
			>
				<div
					style={{
						display: "inline-flex",
						alignItems: "center",
						gap: "var(--space-sm)",
						minWidth: 0,
					}}
				>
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
							borderColor: `color-mix(in srgb, ${categoryColor} 60%, transparent)`,
							maxWidth: "100%",
							whiteSpace: "nowrap",
							overflow: "hidden",
							textOverflow: "ellipsis",
						}}
						title={article.category}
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
							background: sentimentColor,
							boxShadow:
								"0 0 0 1px color-mix(in srgb, var(--color-border) 70%, transparent) inset",
							flex: "0 0 auto",
						}}
					/>
				</div>

				<div ref={shareWrapRef} style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", position: "relative" }}>
					<button
						type="button"
						aria-label="Share"
						onClick={handleOpenShareMenu}
						disabled={!canShare}
						style={{
							appearance: "none",
							border: "1px solid",
							borderColor: "color-mix(in srgb, var(--color-border) 70%, transparent)",
							background:
								"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
							borderRadius: "999px",
							padding: "var(--space-xs)",
							display: "inline-flex",
							alignItems: "center",
							justifyContent: "center",
							cursor: canShare ? "pointer" : "not-allowed",
							transition: "transform 160ms ease, box-shadow 160ms ease",
							flex: "0 0 auto",
							opacity: canShare ? 1 : 0.55,
						}}
						onMouseEnter={(e) => {
							if (!canShare) return;
							(e.currentTarget as HTMLButtonElement).style.transform = "scale(1.06)";
							(e.currentTarget as HTMLButtonElement).style.boxShadow =
								"0 0 0 1px color-mix(in srgb, var(--color-primary) 24%, transparent) inset";
						}}
						onMouseLeave={(e) => {
							(e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
							(e.currentTarget as HTMLButtonElement).style.boxShadow = "none";
						}}
					>
						<svg
							width="20"
							height="20"
							viewBox="0 0 24 24"
							fill="none"
							stroke="var(--color-primary)"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" />
							<path d="M16 6l-4-4-4 4" />
							<path d="M12 2v13" />
						</svg>
					</button>

					{shareOpen ? (
						<div
							role="menu"
							aria-label="Share options"
							style={{
								position: "absolute",
								top: "calc(100% + var(--space-xs))",
								right: 0,
								minWidth: "14rem",
								borderRadius: "calc(var(--space-md) + var(--space-xs))",
								border: "1px solid",
								borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
								background:
									"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 96%, transparent), color-mix(in srgb, var(--color-surface) 86%, transparent))",
								boxShadow:
									"0 0 0 1px color-mix(in srgb, var(--color-border) 70%, transparent) inset",
								padding: "var(--space-xs)",
								zIndex: 5,
							}}
							onClick={(e) => {
								e.stopPropagation();
							}}
						>
							<button
								type="button"
								role="menuitem"
								onClick={handleCopyLink}
								disabled={!canShare}
								style={{
									width: "100%",
									textAlign: "left",
									appearance: "none",
									border: 0,
									background: "transparent",
									color: "var(--color-text)",
									padding: "var(--space-sm) var(--space-md)",
									borderRadius: "calc(var(--space-md))",
									cursor: canShare ? "pointer" : "not-allowed",
									fontWeight: 700,
									opacity: canShare ? 1 : 0.6,
								}}
								onMouseEnter={(e) => {
									(e.currentTarget as HTMLButtonElement).style.background =
										"color-mix(in srgb, var(--color-primary) 10%, transparent)";
								}}
								onMouseLeave={(e) => {
									(e.currentTarget as HTMLButtonElement).style.background = "transparent";
								}}
							>
								Copy link
							</button>

							<a
								href={twitterShare}
								role="menuitem"
								onClick={(e) => openShareWindow(e, twitterShare)}
								style={{
									display: "block",
									textDecoration: "none",
									color: "var(--color-text)",
									padding: "var(--space-sm) var(--space-md)",
									borderRadius: "calc(var(--space-md))",
									fontWeight: 700,
								}}
								onMouseEnter={(e) => {
									(e.currentTarget as HTMLAnchorElement).style.background =
										"color-mix(in srgb, var(--color-primary) 10%, transparent)";
								}}
								onMouseLeave={(e) => {
									(e.currentTarget as HTMLAnchorElement).style.background = "transparent";
								}}
							>
								Share to Twitter
							</a>

							<a
								href={linkedInShare}
								role="menuitem"
								onClick={(e) => openShareWindow(e, linkedInShare)}
								style={{
									display: "block",
									textDecoration: "none",
									color: "var(--color-text)",
									padding: "var(--space-sm) var(--space-md)",
									borderRadius: "calc(var(--space-md))",
									fontWeight: 700,
								}}
								onMouseEnter={(e) => {
									(e.currentTarget as HTMLAnchorElement).style.background =
										"color-mix(in srgb, var(--color-primary) 10%, transparent)";
								}}
								onMouseLeave={(e) => {
									(e.currentTarget as HTMLAnchorElement).style.background = "transparent";
								}}
							>
								Share to LinkedIn
							</a>

							<a
								href={redditShare}
								role="menuitem"
								onClick={(e) => openShareWindow(e, redditShare)}
								style={{
									display: "block",
									textDecoration: "none",
									color: "var(--color-text)",
									padding: "var(--space-sm) var(--space-md)",
									borderRadius: "calc(var(--space-md))",
									fontWeight: 700,
								}}
								onMouseEnter={(e) => {
									(e.currentTarget as HTMLAnchorElement).style.background =
										"color-mix(in srgb, var(--color-primary) 10%, transparent)";
								}}
								onMouseLeave={(e) => {
									(e.currentTarget as HTMLAnchorElement).style.background = "transparent";
								}}
							>
								Share to Reddit
							</a>
						</div>
					) : null}

					{copied ? (
						<div
							role="status"
							aria-live="polite"
							style={{
								position: "absolute",
								top: "calc(100% + var(--space-xs))",
								right: 0,
								padding: "var(--space-xs) var(--space-md)",
								borderRadius: "999px",
								border: "1px solid",
								borderColor: "color-mix(in srgb, var(--color-primary) 35%, transparent)",
								background:
									"linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 18%, transparent), color-mix(in srgb, var(--color-primary) 8%, transparent))",
								color: "var(--color-text)",
								fontSize: "0.85rem",
								fontWeight: 700,
								pointerEvents: "none",
							}}
						>
							Copied!
						</div>
					) : null}

					<button
						type="button"
						aria-label={bookmarked ? "Remove bookmark" : "Add bookmark"}
						onClick={handleToggleBookmark}
						style={{
							appearance: "none",
							border: "1px solid",
							borderColor: "color-mix(in srgb, var(--color-border) 70%, transparent)",
							background:
								"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
							borderRadius: "999px",
							padding: "var(--space-xs)",
							display: "inline-flex",
							alignItems: "center",
							justifyContent: "center",
							cursor: "pointer",
							transition: "transform 160ms ease, box-shadow 160ms ease",
							flex: "0 0 auto",
						}}
						onMouseEnter={(e) => {
							(e.currentTarget as HTMLButtonElement).style.transform = "scale(1.06)";
							(e.currentTarget as HTMLButtonElement).style.boxShadow =
								"0 0 0 1px color-mix(in srgb, var(--color-primary) 24%, transparent) inset";
						}}
						onMouseLeave={(e) => {
							(e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
							(e.currentTarget as HTMLButtonElement).style.boxShadow = "none";
						}}
					>
						<svg
							width="20"
							height="20"
							viewBox="0 0 24 24"
							fill={bookmarked ? "var(--color-primary)" : "none"}
							stroke="var(--color-primary)"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
						</svg>
					</button>
				</div>
			</div>

			{/* Title */}
			<div style={{ display: "flex", flexDirection: "column", gap: "var(--space-xs)", minWidth: 0 }}>
				<button
					type="button"
					onClick={handleTitleClick}
					disabled={!onOpen}
					style={{
						appearance: "none",
						border: 0,
						padding: 0,
						background: "transparent",
						textAlign: "left",
						cursor: onOpen ? "pointer" : "default",
						color: "var(--color-text)",
						fontWeight: 700,
						fontSize: "1.125rem",
						lineHeight: 1.25,
						minWidth: 0,
					}}
					aria-label={`Open: ${article.title}`}
					title={article.title}
				>
					<span
						style={{
							display: "-webkit-box",
							WebkitLineClamp: 2,
							WebkitBoxOrient: "vertical" as const,
							overflow: "hidden",
						}}
					>
						{article.title}
					</span>
				</button>

				<div
					style={{
						color: "var(--color-text-muted)",
						fontSize: "0.95rem",
						lineHeight: 1.5,
						minWidth: 0,
					}}
					title={article.summary}
				>
					<span
						style={{
							display: "-webkit-box",
							WebkitLineClamp: 3,
							WebkitBoxOrient: "vertical" as const,
							overflow: "hidden",
						}}
					>
						{article.summary}
					</span>
				</div>
			</div>

			{/* Footer */}
			<footer
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: "var(--space-md)",
					marginTop: "auto",
					color: "var(--color-text-muted)",
					fontSize: "0.8rem",
					lineHeight: 1.2,
					minWidth: 0,
				}}
			>
				<span
					style={{
						minWidth: 0,
						whiteSpace: "nowrap",
						overflow: "hidden",
						textOverflow: "ellipsis",
					}}
					title={article.source}
				>
					{article.source}
				</span>

				<span style={{ flex: "0 0 auto" }}>{published}</span>
			</footer>
		</article>
	);
}

