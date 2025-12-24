import * as React from "react";

export type SentimentFilter = "all" | "positive" | "neutral" | "negative";

export interface FilterPanelValue {
	category: string;
	source: string;
	sentiment: SentimentFilter;
}

export interface FilterPanelProps {
	categories: string[];
	sources: string[];
	value: FilterPanelValue;
	onChange: (next: FilterPanelValue) => void;
	onClear: () => void;
	className?: string;
}

function uniqueSorted(values: string[]): string[] {
	const cleaned = values.map((v) => v.trim()).filter(Boolean);
	return Array.from(new Set(cleaned)).sort((a, b) => a.localeCompare(b));
}

function sentimentColor(sentiment: SentimentFilter): string {
	switch (sentiment) {
		case "positive":
			return "var(--color-positive)";
		case "neutral":
			return "var(--color-neutral)";
		case "negative":
			return "var(--color-negative)";
		case "all":
		default:
			return "var(--color-text-muted)";
	}
}

function isActive(value: FilterPanelValue): boolean {
	return Boolean(value.category || value.source || (value.sentiment && value.sentiment !== "all"));
}

export function FilterPanel({ categories, sources, value, onChange, onClear, className }: FilterPanelProps) {
	const categoryOptions = React.useMemo(() => {
		const baseline = ["AI", "ML", "Research", "Industry"];
		return uniqueSorted([...baseline, ...categories]);
	}, [categories]);

	const sourceOptions = React.useMemo(() => uniqueSorted(sources), [sources]);

	const active = isActive(value);

	return (
		<section
			className={className}
			aria-label="Filters"
			style={{
				border: "1px solid",
				borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
				borderRadius: "calc(var(--space-md) + var(--space-xs))",
				padding: "var(--space-md)",
				background:
					"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
				backdropFilter: "blur(14px)",
				WebkitBackdropFilter: "blur(14px)",
				display: "flex",
				flexDirection: "column",
				gap: "var(--space-md)",
			}}
		>
			<div className="flex flex-col md:flex-row md:items-end gap-[var(--space-md)]">
				<div className="flex flex-col gap-[var(--space-xs)] min-w-0">
					<label style={{ color: "var(--color-text-muted)", fontSize: "0.85rem" }}>Category</label>
					<select
						value={value.category}
						onChange={(e) => onChange({ ...value, category: e.target.value })}
						style={{
							appearance: "none",
							border: "1px solid",
							borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
							background:
								"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
							color: "var(--color-text)",
							borderRadius: "var(--space-sm)",
							padding: "var(--space-sm) var(--space-md)",
							minWidth: 0,
						}}
					>
						<option value="">All</option>
						{categoryOptions.map((c) => (
							<option key={c} value={c}>
								{c}
							</option>
						))}
					</select>
				</div>

				<div className="flex flex-col gap-[var(--space-xs)] min-w-0">
					<label style={{ color: "var(--color-text-muted)", fontSize: "0.85rem" }}>Source</label>
					<select
						value={value.source}
						onChange={(e) => onChange({ ...value, source: e.target.value })}
						style={{
							appearance: "none",
							border: "1px solid",
							borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
							background:
								"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
							color: "var(--color-text)",
							borderRadius: "var(--space-sm)",
							padding: "var(--space-sm) var(--space-md)",
							minWidth: 0,
						}}
					>
						<option value="">All</option>
						{sourceOptions.map((s) => (
							<option key={s} value={s}>
								{s}
							</option>
						))}
					</select>
				</div>

				<div className="flex flex-col gap-[var(--space-xs)]">
					<label style={{ color: "var(--color-text-muted)", fontSize: "0.85rem" }}>Sentiment</label>
					<div className="flex flex-wrap gap-[var(--space-sm)]">
						{(["all", "positive", "neutral", "negative"] as SentimentFilter[]).map((s) => {
							const selected = value.sentiment === s;
							return (
								<button
									key={s}
									type="button"
									onClick={() => onChange({ ...value, sentiment: s })}
									style={{
										appearance: "none",
										border: "1px solid",
										borderColor: selected
											? `color-mix(in srgb, ${sentimentColor(s)} 55%, transparent)`
											: "color-mix(in srgb, var(--color-border) 75%, transparent)",
										background: selected
											? `linear-gradient(135deg, color-mix(in srgb, ${sentimentColor(s)} 22%, transparent), color-mix(in srgb, ${sentimentColor(s)} 10%, transparent))`
											: "linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
										color: "var(--color-text)",
										borderRadius: "999px",
										padding: "var(--space-xs) var(--space-md)",
										cursor: "pointer",
										fontSize: "0.85rem",
										display: "inline-flex",
										alignItems: "center",
										gap: "var(--space-sm)",
									}}
								>
									<span
										aria-hidden="true"
										style={{
											width: "var(--space-sm)",
											height: "var(--space-sm)",
											borderRadius: "999px",
											background: sentimentColor(s),
											boxShadow:
												"0 0 0 1px color-mix(in srgb, var(--color-border) 65%, transparent) inset",
										}}
									/>
									<span style={{ textTransform: "capitalize" }}>{s}</span>
								</button>
							);
						})}
					</div>
				</div>

				<div className="md:ml-auto">
					<button
						type="button"
						onClick={onClear}
						disabled={!active}
						style={{
							appearance: "none",
							border: "1px solid",
							borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
							background:
								"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
							color: active ? "var(--color-text)" : "var(--color-text-muted)",
							borderRadius: "999px",
							padding: "var(--space-sm) var(--space-md)",
							cursor: active ? "pointer" : "not-allowed",
							opacity: active ? 1 : 0.7,
						}}
					>
						Clear filters
					</button>
				</div>
			</div>
		</section>
	);
}

