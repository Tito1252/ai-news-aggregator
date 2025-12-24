import type { NextFunction, Request, Response } from "express";
import { countNewArticles, getArticleById, listArticles } from "../services/articleService";
import { HttpError } from "../utils/httpError";

function parsePositiveInt(value: unknown, fallback: number): number {
	if (typeof value !== "string") return fallback;
	const parsed = Number.parseInt(value, 10);
	if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
	return parsed;
}

function parseNonNegativeInt(value: unknown, fallback: number): number {
	if (typeof value !== "string") return fallback;
	const parsed = Number.parseInt(value, 10);
	if (!Number.isFinite(parsed) || parsed < 0) return fallback;
	return parsed;
}

function clamp(n: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, n));
}

function parseOptionalString(value: unknown): string | undefined {
	if (typeof value !== "string") return undefined;
	const trimmed = value.trim();
	return trimmed.length ? trimmed : undefined;
}

function parseSince(value: unknown): Date {
	if (typeof value !== "string") throw new HttpError(400, "Missing 'since' query param");
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) throw new HttpError(400, "Invalid 'since' query param (expected ISO date)");
	return date;
}

export async function getArticles(req: Request, res: Response, next: NextFunction) {
	try {
		const take = clamp(parsePositiveInt(req.query.limit, 20), 1, 100);
		const skip = parseNonNegativeInt(req.query.offset, 0);
		const category = parseOptionalString(req.query.category);
		const sentiment = parseOptionalString(req.query.sentiment);
		const source = parseOptionalString(req.query.source);
		const search = parseOptionalString(req.query.search);

		const articles = await listArticles({ take, skip, category, sentiment, source, search });
		res.json(articles);
	} catch (err) {
		next(err);
	}
}

export async function getArticle(req: Request, res: Response, next: NextFunction) {
	try {
		const id = req.params.id;
		if (!id) throw new HttpError(400, "Missing article id");

		const article = await getArticleById(id);
		if (!article) throw new HttpError(404, "Article not found");

		res.json(article);
	} catch (err) {
		next(err);
	}
}

export async function getNewArticlesCount(req: Request, res: Response, next: NextFunction) {
	try {
		const since = parseSince(req.query.since);
		const category = parseOptionalString(req.query.category);
		const sentiment = parseOptionalString(req.query.sentiment);
		const source = parseOptionalString(req.query.source);
		const search = parseOptionalString(req.query.search);

		const count = await countNewArticles({ since, category, sentiment, source, search });
		res.json({ count });
	} catch (err) {
		next(err);
	}
}
