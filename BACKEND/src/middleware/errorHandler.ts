import type { NextFunction, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { HttpError } from "../utils/httpError";
import { logger } from "../utils/logger";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
	const fallback = { status: 500, message: "Internal Server Error" };

	if (err instanceof HttpError) {
		if (err.status >= 500) {
			logger.error("Request failed", { status: err.status, message: err.message, details: err.details });
		}
		return res.status(err.status).json({ error: err.message, details: err.details });
	}

	if (err instanceof Prisma.PrismaClientKnownRequestError) {
		if (err.code === "P2002") {
			return res.status(409).json({ error: "Conflict" });
		}
		if (err.code === "P2003") {
			return res.status(400).json({ error: "Invalid reference" });
		}
		if (err.code === "P2025") {
			return res.status(404).json({ error: "Not found" });
		}

		logger.error("Prisma request error", { code: err.code, message: err.message });
		return res.status(500).json({ error: fallback.message });
	}

	logger.error("Unhandled error", { error: String(err) });
	return res.status(fallback.status).json({ error: fallback.message });
}
