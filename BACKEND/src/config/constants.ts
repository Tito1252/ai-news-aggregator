import dotenv from "dotenv";

dotenv.config();

function requireEnv(name: string): string {
	const value = process.env[name];
	if (!value) {
		throw new Error(`Missing required environment variable: ${name}`);
	}
	return value;
}

export const PORT = Number(process.env.PORT ?? 5000);

export const DATABASE_URL = requireEnv("DATABASE_URL");

export const OPENAI_API_KEY = process.env.OPENAI_API_KEY ?? "";

export const NEWS_API_KEY = process.env.NEWS_API_KEY ?? "";

export const ENABLE_FETCH_JOB = process.env.ENABLE_FETCH_JOB === "true";

export const FETCH_INTERVAL_MINUTES = Number(process.env.FETCH_INTERVAL_MINUTES ?? 60);

export const RSS_FEEDS = (process.env.RSS_FEEDS ?? "")
	.split(",")
	.map((s) => s.trim())
	.filter(Boolean);

export const REDDIT_USER_AGENT = process.env.REDDIT_USER_AGENT ?? "ai-news-backend/1.0";

export const ENABLE_REDDIT_FETCH = process.env.ENABLE_REDDIT_FETCH !== "false";

