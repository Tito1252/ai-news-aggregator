import * as React from "react";
import { Link, NavLink, useSearchParams } from "react-router-dom";

import { useDebounce } from "../../hooks/useDebounce";
import { useTheme } from "../../context/ThemeContext";
import { usePwaInstall } from "../../context/PwaInstallContext";

function lastTokenLength(value: string): number {
	const trimmedRight = value.replace(/\s+$/g, "");
	if (!trimmedRight) return 0;
	const parts = trimmedRight.split(/\s+/g);
	const last = parts[parts.length - 1] ?? "";
	return last.length;
}

export function Header() {
	const { theme, toggleTheme } = useTheme();
	const { canInstall, promptInstall } = usePwaInstall();
	const [searchParams, setSearchParams] = useSearchParams();
	const searchFromUrl = searchParams.get("search") ?? "";
	const [searchText, setSearchText] = React.useState(searchFromUrl);
	const debouncedSearch = useDebounce(searchText, 320);

	React.useEffect(() => {
		setSearchText(searchFromUrl);
	}, [searchFromUrl]);

	React.useEffect(() => {
		const raw = debouncedSearch;
		const next = raw.trim();
		const currentWordLen = lastTokenLength(raw);

		// Auto-search after a short pause (debounce). We avoid very short queries.
		// For longer queries, we wait until the current word is reasonably complete.
		const minLen = next.length <= 4 ? 2 : 5;
		const endedWord = /[\s.,;:!?)]$/.test(raw);
		const shouldApply = next.length === 0 || (next.length >= minLen && (endedWord || currentWordLen >= minLen));

		setSearchParams(
			(prev) => {
				if (!shouldApply) return prev;
				const sp = new URLSearchParams(prev);
				if (next.length === 0 || next.length < 2) sp.delete("search");
				else sp.set("search", next);
				return sp.toString() === prev.toString() ? prev : sp;
			},
			{ replace: true }
		);
	}, [debouncedSearch, setSearchParams]);

	const applySearch = React.useCallback(() => {
		const next = searchText.trim();
		setSearchParams(
			(prev) => {
				const sp = new URLSearchParams(prev);
				if (next && next.length >= 1) sp.set("search", next);
				else sp.delete("search");
				return sp.toString() === prev.toString() ? prev : sp;
			},
			{ replace: true }
		);
	}, [searchText, setSearchParams]);

	const clearSearch = () => {
		setSearchText("");
		setSearchParams(
			(prev) => {
				const sp = new URLSearchParams(prev);
				sp.delete("search");
				return sp;
			},
			{ replace: true }
		);
	};

	return (
		<header
			style={{
				padding: "var(--space-lg) var(--space-xl)",
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				gap: "var(--space-lg)",
				background: "var(--color-bg)",
				color: "var(--color-text)",
			}}
		>
			<div style={{ display: "flex", flexDirection: "column" }}>
				<Link
					to="/"
					style={{
						color: "var(--color-text)",
						textDecoration: "none",
						fontWeight: 800,
						fontSize: "1.25rem",
						lineHeight: 1,
					}}
				>
					AI News
				</Link>
				<span style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>
					Live AI headlines
				</span>
			</div>

			<div
				style={{
					display: "flex",
					alignItems: "center",
					gap: "var(--space-md)",
					flex: "1 1 auto",
					justifyContent: "flex-end",
				}}
			>
				<div
					style={{
						display: "flex",
						alignItems: "center",
						gap: "var(--space-sm)",
						border: "1px solid",
						borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
						borderRadius: "999px",
						padding: "var(--space-xs) var(--space-sm)",
						background:
							"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
						minWidth: "min(26rem, 46vw)",
						maxWidth: "32rem",
					}}
				>
					<svg
						width="18"
						height="18"
						viewBox="0 0 24 24"
						fill="none"
						stroke="var(--color-text-muted)"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<circle cx="11" cy="11" r="8" />
						<path d="m21 21-4.3-4.3" />
					</svg>

					<input
						type="text"
						value={searchText}
						onChange={(e) => setSearchText(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === "Enter") {
								e.preventDefault();
								applySearch();
							}
						}}
						placeholder="Search AI news..."
						aria-label="Search"
						style={{
							flex: "1 1 auto",
							minWidth: 0,
							background: "transparent",
							border: 0,
							outline: "none",
							color: "var(--color-text)",
							fontSize: "0.95rem",
							padding: "var(--space-xs) var(--space-sm)",
						}}
					/>

					{searchText.trim().length > 0 ? (
						<button
							type="button"
							onClick={clearSearch}
							aria-label="Clear search"
							style={{
								appearance: "none",
								border: 0,
								background: "transparent",
								color: "var(--color-text-muted)",
								cursor: "pointer",
								padding: "var(--space-xs)",
								borderRadius: "999px",
							}}
							onMouseEnter={(e) => {
								(e.currentTarget as HTMLButtonElement).style.color = "var(--color-text)";
							}}
							onMouseLeave={(e) => {
								(e.currentTarget as HTMLButtonElement).style.color = "var(--color-text-muted)";
							}}
						>
							×
						</button>
					) : null}
				</div>

				<nav
					aria-label="Primary"
					style={{ display: "flex", alignItems: "center", gap: "var(--space-md)" }}
				>
					<NavLink
					to="/"
					end
					style={({ isActive }) => ({
						color: isActive ? "var(--color-text)" : "var(--color-text-muted)",
						textDecoration: "none",
						border: "1px solid",
						borderColor: isActive
							? "color-mix(in srgb, var(--color-primary) 35%, transparent)"
							: "color-mix(in srgb, var(--color-border) 75%, transparent)",
						borderRadius: "999px",
						padding: "var(--space-xs) var(--space-md)",
						background: isActive
							? "linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 18%, transparent), color-mix(in srgb, var(--color-primary) 8%, transparent))"
							: "linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
						fontSize: "0.9rem",
						fontWeight: 700,
					})}
					>
						Home
					</NavLink>

					<NavLink
					to="/bookmarks"
					style={({ isActive }) => ({
						color: isActive ? "var(--color-text)" : "var(--color-text-muted)",
						textDecoration: "none",
						border: "1px solid",
						borderColor: isActive
							? "color-mix(in srgb, var(--color-primary) 35%, transparent)"
							: "color-mix(in srgb, var(--color-border) 75%, transparent)",
						borderRadius: "999px",
						padding: "var(--space-xs) var(--space-md)",
						background: isActive
							? "linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 18%, transparent), color-mix(in srgb, var(--color-primary) 8%, transparent))"
							: "linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
						fontSize: "0.9rem",
						fontWeight: 700,
					})}
					>
						Bookmarks
					</NavLink>
				</nav>

				{canInstall ? (
					<button
						type="button"
						onClick={() => void promptInstall()}
						aria-label="Install app"
						title="Install"
						style={{
							appearance: "none",
							border: "1px solid",
							borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
							borderRadius: "999px",
							padding: "var(--space-xs) var(--space-md)",
							background:
								"linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 18%, transparent), color-mix(in srgb, var(--color-primary) 8%, transparent))",
							color: "var(--color-text)",
							cursor: "pointer",
							display: "inline-flex",
							alignItems: "center",
							gap: "var(--space-sm)",
							fontSize: "0.9rem",
							fontWeight: 800,
						}}
					>
						<svg
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
							<polyline points="7 10 12 15 17 10" />
							<line x1="12" y1="15" x2="12" y2="3" />
						</svg>
						Install
					</button>
				) : null}

				<button
					type="button"
					onClick={toggleTheme}
					aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
					title={theme === "dark" ? "Light mode" : "Dark mode"}
					style={{
						appearance: "none",
						border: "1px solid",
						borderColor: "color-mix(in srgb, var(--color-border) 75%, transparent)",
						borderRadius: "999px",
						padding: "var(--space-xs) var(--space-md)",
						background:
							"linear-gradient(135deg, color-mix(in srgb, var(--color-surface) 92%, transparent), color-mix(in srgb, var(--color-surface) 78%, transparent))",
						color: "var(--color-text)",
						cursor: "pointer",
						display: "inline-flex",
						alignItems: "center",
						gap: "var(--space-sm)",
						fontSize: "0.9rem",
						fontWeight: 700,
					}}
				>
					{theme === "dark" ? (
						<svg
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<circle cx="12" cy="12" r="5" />
							<path d="M12 1v2" />
							<path d="M12 21v2" />
							<path d="M4.22 4.22l1.42 1.42" />
							<path d="M18.36 18.36l1.42 1.42" />
							<path d="M1 12h2" />
							<path d="M21 12h2" />
							<path d="M4.22 19.78l1.42-1.42" />
							<path d="M18.36 5.64l1.42-1.42" />
						</svg>
					) : (
						<svg
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
						</svg>
					)}
				</button>
			</div>
		</header>
	);
}

