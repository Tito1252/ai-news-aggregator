import * as React from "react";

export type ArticleCardSkeletonProps = {
	className?: string;
};

function SkeletonBlock({
	width,
	height,
	radius,
	className,
}: {
	width: string;
	height: string;
	radius: string;
	className?: string;
}) {
	return (
		<div
			className={className}
			style={{
				width,
				height,
				borderRadius: radius,
				backgroundColor: "color-mix(in srgb, var(--color-border) 55%, transparent)",
			}}
		/>
	);
}

export function ArticleCardSkeleton({ className }: ArticleCardSkeletonProps) {
	const rootClassName = ["ai-skeleton-pulse", className].filter(Boolean).join(" ");
	return (
		<article
			className={rootClassName}
			aria-hidden="true"
			style={{
				position: "relative",
				borderRadius: "calc(var(--space-md) + var(--space-xs))",
				padding: "var(--space-lg)",
				background:
					"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 88%, transparent), color-mix(in srgb, var(--color-surface) 76%, transparent))",
				border: "1px solid transparent",
				backgroundClip: "padding-box",
				boxShadow: "0 0 0 1px color-mix(in srgb, var(--color-border) 70%, transparent) inset",
				backdropFilter: "blur(18px)",
				WebkitBackdropFilter: "blur(18px)",
				display: "flex",
				flexDirection: "column",
				gap: "var(--space-md)",
				minWidth: 0,
				transform: "translateZ(0)",
			}}
		>
			{/* Top row: category badge + sentiment dot + bookmark */}
			<div
				style={{
					display: "flex",
					alignItems: "flex-start",
					justifyContent: "space-between",
					gap: "var(--space-md)",
					minWidth: 0,
				}}
			>
				<div style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-sm)", minWidth: 0 }}>
					<SkeletonBlock
						width="40%"
						height="calc(var(--space-md) + var(--space-xs))"
						radius="999px"
						className="ai-skeleton-shimmer"
					/>
					<SkeletonBlock
						width="var(--space-sm)"
						height="var(--space-sm)"
						radius="999px"
						className="ai-skeleton-shimmer"
					/>
				</div>
+
				<div
					className="ai-skeleton-shimmer"
					style={{
						width: "calc(var(--space-xl) + var(--space-xs))",
						height: "calc(var(--space-xl) + var(--space-xs))",
						borderRadius: "999px",
						flex: "0 0 auto",
						backgroundColor: "color-mix(in srgb, var(--color-border) 55%, transparent)",
					}}
				/>
			</div>
+
			{/* Title */}
			<div style={{ display: "flex", flexDirection: "column", gap: "var(--space-xs)", minWidth: 0 }}>
				<SkeletonBlock
					width="92%"
					height="calc(var(--space-lg) + var(--space-xs))"
					radius="var(--space-sm)"
					className="ai-skeleton-shimmer"
				/>
				<SkeletonBlock
					width="78%"
					height="calc(var(--space-lg) + var(--space-xs))"
					radius="var(--space-sm)"
					className="ai-skeleton-shimmer"
				/>
			</div>
+
			{/* Summary */}
			<div style={{ display: "flex", flexDirection: "column", gap: "var(--space-sm)" }}>
				<SkeletonBlock width="100%" height="var(--space-md)" radius="var(--space-sm)" className="ai-skeleton-shimmer" />
				<SkeletonBlock width="92%" height="var(--space-md)" radius="var(--space-sm)" className="ai-skeleton-shimmer" />
				<SkeletonBlock width="78%" height="var(--space-md)" radius="var(--space-sm)" className="ai-skeleton-shimmer" />
			</div>
+
			{/* Footer */}
			<footer
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: "var(--space-md)",
					marginTop: "auto",
					minWidth: 0,
				}}
			>
				<SkeletonBlock width="35%" height="var(--space-md)" radius="var(--space-sm)" className="ai-skeleton-shimmer" />
				<SkeletonBlock width="25%" height="var(--space-md)" radius="var(--space-sm)" className="ai-skeleton-shimmer" />
			</footer>
		</article>
	);
}
