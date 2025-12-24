import * as React from "react";

export type ErrorStateProps = {
	error?: string | null;
	onRetry?: () => void;
};

export function ErrorState({ error, onRetry }: ErrorStateProps) {
	return (
		<div
			role="alert"
			style={{
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				textAlign: "center",
				gap: "var(--space-sm)",
				border: "1px solid",
				borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
				borderRadius: "calc(var(--space-md) + var(--space-xs))",
				padding: "var(--space-xl)",
				background:
					"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 90%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
				color: "var(--color-text)",
				maxWidth: "42rem",
			}}
		>
			<div
				style={{
					width: "3rem",
					height: "3rem",
					borderRadius: "999px",
					display: "grid",
					placeItems: "center",
					border: "1px solid",
					borderColor: "color-mix(in srgb, var(--color-primary) 35%, transparent)",
					background:
						"linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 14%, transparent), color-mix(in srgb, var(--color-primary) 6%, transparent))",
				}}
				aria-hidden="true"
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
				>
					<path d="M12 9v4" />
					<path d="M12 17h.01" />
					<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
				</svg>
			</div>

			<div className="text-xl font-bold">Oops! Something went wrong</div>

			{error ? (
				<div style={{ color: "var(--color-text-muted)", maxWidth: "36rem" }}>{error}</div>
			) : null}

			{onRetry ? (
				<button
					type="button"
					onClick={onRetry}
					style={{
						appearance: "none",
						border: "1px solid",
						borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
						background:
							"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
						color: "var(--color-text)",
						borderRadius: "999px",
						padding: "var(--space-sm) var(--space-lg)",
						cursor: "pointer",
						fontWeight: 700,
						marginTop: "var(--space-sm)",
					}}
				>
					Retry
				</button>
			) : null}
		</div>
	);
}
