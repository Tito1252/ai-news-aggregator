import type { NextFunction, Request, Response } from "express";
import { prisma } from "../config/database";
import { HttpError } from "../utils/httpError";
import { createBookmark, deleteBookmark, listBookmarks } from "../services/bookmarkService";

function parseOptionalString(value: unknown): string | null {
	if (typeof value !== "string") return null;
	const trimmed = value.trim();
	return trimmed.length ? trimmed : null;
}

export async function postBookmark(req: Request, res: Response, next: NextFunction) {
	try {
		const articleId = typeof req.body?.articleId === "string" ? req.body.articleId : "";
		if (!articleId) throw new HttpError(400, "articleId is required");

		const exists = await prisma.article.findUnique({ where: { id: articleId }, select: { id: true } });
		if (!exists) throw new HttpError(404, "Article not found");

		const userId = parseOptionalString(req.body?.userId);
		const bookmark = await createBookmark({ articleId, userId });
		res.status(201).json(bookmark);
	} catch (err) {
		next(err);
	}
}

export async function getBookmarks(req: Request, res: Response, next: NextFunction) {
	try {
		const userId = parseOptionalString(req.query.userId);
		const bookmarks = await listBookmarks({ userId });
		res.json(bookmarks);
	} catch (err) {
		next(err);
	}
}

export async function deleteBookmarkById(req: Request, res: Response, next: NextFunction) {
	try {
		const id = req.params.id;
		if (!id) throw new HttpError(400, "Missing bookmark id");

		await deleteBookmark({ id });
		res.status(204).send();
	} catch (err) {
		next(err);
	}
}
