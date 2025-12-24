import * as React from "react";

export type LoadingSpinnerProps = {
	size?: number;
	label?: string;
};

export function LoadingSpinner({ size = 18, label = "Loading" }: LoadingSpinnerProps) {
	return (
		<div style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-sm)" }} aria-label={label}>
			<span
				aria-hidden="true"
				style={{
					width: size,
					height: size,
					borderRadius: "999px",
					border: "2px solid",
					borderColor: "color-mix(in srgb, var(--color-border) 80%, transparent)",
					borderTopColor: "var(--color-primary)",
					animation: "ai-spinner 900ms linear infinite",
					display: "inline-block",
				}}
			/>
			<span style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>{label}</span>
		</div>
	);
}

