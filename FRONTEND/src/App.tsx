import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { Header } from "./components/layout/Header";
import { BookmarkProvider } from "./context/BookmarkContext";
import { PwaInstallProvider } from "./context/PwaInstallContext";
import { ThemeProvider } from "./context/ThemeContext";
import ArticlePage from "./pages/Article";
import BookmarksPage from "./pages/Bookmarks";
import Home from "./pages/Home";

export default function App() {
	return (
		<PwaInstallProvider>
			<ThemeProvider>
				<BookmarkProvider>
					<BrowserRouter>
						<Header />
						<Routes>
							<Route path="/" element={<Home />} />
							<Route path="/article/:id" element={<ArticlePage />} />
							<Route path="/bookmarks" element={<BookmarksPage />} />
							<Route path="*" element={<Navigate to="/" replace />} />
						</Routes>
					</BrowserRouter>
				</BookmarkProvider>
			</ThemeProvider>
		</PwaInstallProvider>
	);
}
