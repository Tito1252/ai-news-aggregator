import * as React from "react";

export type Theme = "dark" | "light";

type ThemeContextValue = {
	theme: Theme;
	setTheme: (theme: Theme) => void;
	toggleTheme: () => void;
};

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "ai-news-theme";

function isTheme(value: unknown): value is Theme {
	return value === "dark" || value === "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
	const [theme, setThemeState] = React.useState<Theme>("dark");

	React.useEffect(() => {
		try {
			const raw = window.localStorage.getItem(STORAGE_KEY);
			if (raw && isTheme(raw)) {
				setThemeState(raw);
			}
		} catch {
			// ignore
		}
	}, []);

	React.useEffect(() => {
		try {
			window.localStorage.setItem(STORAGE_KEY, theme);
		} catch {
			// ignore
		}

		document.documentElement.dataset.theme = theme;
		document.documentElement.style.colorScheme = theme;
	}, [theme]);

	const setTheme = React.useCallback((next: Theme) => {
		setThemeState(next);
	}, []);

	const toggleTheme = React.useCallback(() => {
		setThemeState((prev) => (prev === "dark" ? "light" : "dark"));
	}, []);

	const value = React.useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme]);

	return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
	const ctx = React.useContext(ThemeContext);
	if (!ctx) {
		throw new Error("useTheme must be used within ThemeProvider");
	}
	return ctx;
}
