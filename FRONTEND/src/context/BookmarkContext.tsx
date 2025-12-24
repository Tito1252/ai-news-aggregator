import * as React from "react";

const STORAGE_KEY = "ai-news-bookmarks";

export interface BookmarkContextValue {
	bookmarkedIds: string[];
	addBookmark: (articleId: string) => void;
	removeBookmark: (articleId: string) => void;
	isBookmarked: (articleId: string) => boolean;
}

const BookmarkContext = React.createContext<BookmarkContextValue | undefined>(undefined);

function readInitialBookmarks(): string[] {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return [];
		const parsed: unknown = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.filter((v): v is string => typeof v === "string" && v.trim().length > 0);
	} catch {
		return [];
	}
}

function writeBookmarks(ids: string[]) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
	} catch {
		// ignore storage errors
	}
}

export function BookmarkProvider({ children }: { children: React.ReactNode }) {
	const [bookmarkedIds, setBookmarkedIds] = React.useState<string[]>(() => {
		if (typeof window === "undefined") return [];
		return readInitialBookmarks();
	});

	React.useEffect(() => {
		writeBookmarks(bookmarkedIds);
	}, [bookmarkedIds]);

	const bookmarkedSet = React.useMemo(() => new Set(bookmarkedIds), [bookmarkedIds]);

	const addBookmark = React.useCallback((articleId: string) => {
		setBookmarkedIds((prev) => {
			if (!articleId) return prev;
			if (prev.includes(articleId)) return prev;
			return [...prev, articleId];
		});
	}, []);

	const removeBookmark = React.useCallback((articleId: string) => {
		setBookmarkedIds((prev) => prev.filter((id) => id !== articleId));
	}, []);

	const isBookmarked = React.useCallback(
		(articleId: string) => {
			if (!articleId) return false;
			return bookmarkedSet.has(articleId);
		},
		[bookmarkedSet]
	);

	const value = React.useMemo<BookmarkContextValue>(
		() => ({ bookmarkedIds, addBookmark, removeBookmark, isBookmarked }),
		[bookmarkedIds, addBookmark, removeBookmark, isBookmarked]
	);

	return <BookmarkContext.Provider value={value}>{children}</BookmarkContext.Provider>;
}

export function useBookmarks(): BookmarkContextValue {
	const ctx = React.useContext(BookmarkContext);
	if (!ctx) throw new Error("useBookmarks must be used within BookmarkProvider");
	return ctx;
}

