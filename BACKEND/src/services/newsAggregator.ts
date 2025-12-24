import Parser from "rss-parser";
import { ENABLE_REDDIT_FETCH, NEWS_API_KEY, REDDIT_USER_AGENT, RSS_FEEDS } from "../config/constants";
import { prisma } from "../config/database";
import { logger } from "../utils/logger";
import { broadcastNewArticles } from "../realtime/wsHub";
import { classifyCategory } from "./categoryClassifier";
import { summarizeArticle } from "./aiSummarizer";
import { analyzeSentiment } from "./sentimentAnalyzer";

export type AggregatedArticle = {
	title: string;
	content: string;
	source: string;
	url: string;
	publishedAt: Date;
	imageUrl?: string | null;
};

const DEFAULT_CATEGORY = "AI";

function safeDate(value: unknown): Date {
	const date = new Date(typeof value === "string" ? value : Date.now());
	return Number.isNaN(date.getTime()) ? new Date() : date;
}

function normalizeUrl(url: string): string {
	return url.trim();
}

export async function fetchFromNewsApi(params: {
	query: string;
	pageSize: number;
}): Promise<AggregatedArticle[]> {
	if (!NEWS_API_KEY) {
		logger.warn("NEWS_API_KEY not set; skipping NewsAPI fetch");
		return [];
	}

	const url = new URL("https://newsapi.org/v2/everything");
	url.searchParams.set("q", params.query);
	url.searchParams.set("pageSize", String(params.pageSize));
	url.searchParams.set("sortBy", "publishedAt");
	url.searchParams.set("language", "en");

	const resp = await fetch(url, {
		headers: { "X-Api-Key": NEWS_API_KEY }
	});
	if (!resp.ok) {
		logger.warn("NewsAPI request failed", { status: resp.status });
		return [];
	}
	const json = (await resp.json()) as any;
	const articles = Array.isArray(json?.articles) ? json.articles : [];
	return articles
		.map((a: any) => {
			const link = typeof a?.url === "string" ? a.url : "";
			return {
				title: typeof a?.title === "string" ? a.title : "",
				content:
					typeof a?.content === "string"
						? a.content
						: typeof a?.description === "string"
							? a.description
							: "",
				source: typeof a?.source?.name === "string" ? a.source.name : "NewsAPI",
				url: normalizeUrl(link),
				publishedAt: safeDate(a?.publishedAt),
				imageUrl: typeof a?.urlToImage === "string" ? a.urlToImage : null
			} satisfies AggregatedArticle;
		})
		.filter((a: AggregatedArticle) => a.title && a.url);
}

export async function fetchFromReddit(params: { subreddit: string; limit: number }): Promise<AggregatedArticle[]> {
	if (!ENABLE_REDDIT_FETCH) {
		return [];
	}

	const url = `https://www.reddit.com/r/${encodeURIComponent(params.subreddit)}/new.json?limit=${params.limit}&raw_json=1`;
	const resp = await fetch(url, {
		headers: {
			"User-Agent": REDDIT_USER_AGENT,
			Accept: "application/json"
		}
	});
	if (!resp.ok) {
		logger.warn("Reddit fetch failed", {
			status: resp.status,
			hint: resp.status === 403 ? "Reddit blocked the request; set REDDIT_USER_AGENT or disable via ENABLE_REDDIT_FETCH=false" : undefined
		});
		return [];
	}
	const json = (await resp.json()) as any;
	const children = json?.data?.children;
	if (!Array.isArray(children)) return [];

	return children
		.map((c: any) => c?.data)
		.filter(Boolean)
		.map((d: any) => {
			const permalink = typeof d?.permalink === "string" ? `https://www.reddit.com${d.permalink}` : "";
			return {
				title: typeof d?.title === "string" ? d.title : "",
				content: typeof d?.selftext === "string" ? d.selftext : "",
				source: `reddit:r/${params.subreddit}`,
				url: normalizeUrl(permalink),
				publishedAt: new Date((Number(d?.created_utc) || Date.now() / 1000) * 1000),
				imageUrl: null
			} satisfies AggregatedArticle;
		})
		.filter((a: AggregatedArticle) => a.title && a.url);
}

export async function fetchFromRss(feedUrls: string[]): Promise<AggregatedArticle[]> {
	const parser = new Parser();
	const results: AggregatedArticle[] = [];

	for (const feedUrl of feedUrls) {
		try {
			const feed = await parser.parseURL(feedUrl);
			const items = (feed.items ?? []).slice(0, 25);
			for (const item of items) {
				const link = typeof item.link === "string" ? item.link : "";
				if (!link) continue;
				results.push({
					title: typeof item.title === "string" ? item.title : "",
					content:
						typeof (item as any).contentSnippet === "string"
							? (item as any).contentSnippet
							: typeof (item as any).content === "string"
								? (item as any).content
								: "",
					source: feed.title || "RSS",
					url: normalizeUrl(link),
					publishedAt: safeDate(item.isoDate ?? item.pubDate),
					imageUrl: null
				});
			}
		} catch (err) {
			logger.warn("RSS fetch failed", { feedUrl, error: String(err) });
		}
	}

	return results.filter((a) => a.title && a.url);
}

export async function ingestLatestNews(): Promise<{ insertedOrUpdated: number }>
{
	const [newsApi, reddit, rss] = await Promise.all([
		fetchFromNewsApi({ query: "AI OR artificial intelligence OR LLM", pageSize: 20 }),
		fetchFromReddit({ subreddit: "MachineLearning", limit: 25 }),
		fetchFromRss(RSS_FEEDS.length ? RSS_FEEDS : [
			"https://openai.com/news/rss.xml",
			"https://huggingface.co/blog/feed.xml",
			"https://deepmind.google/blog/rss.xml"
		])
	]);

	const combined = [...newsApi, ...reddit, ...rss];
	const byUrl = new Map<string, AggregatedArticle>();
	for (const a of combined) {
		if (!a.url) continue;
		if (!byUrl.has(a.url)) byUrl.set(a.url, a);
	}

	let insertedOrUpdated = 0;
	let newCount = 0;
	let latestPublishedAt: Date | null = null;
	for (const article of byUrl.values()) {
		const existing = await prisma.article.findUnique({ where: { url: article.url }, select: { id: true } });
		const isNew = !existing;

		const summary = await summarizeArticle({ title: article.title, content: article.content, source: article.source });
		const sentiment = analyzeSentiment(summary);
		const category = classifyCategory({
			title: article.title,
			summary,
			content: article.content,
			source: article.source,
		});

		await prisma.article.upsert({
			where: { url: article.url },
			create: {
				title: article.title,
				summary,
				content: article.content || summary,
				source: article.source,
				url: article.url,
				publishedAt: article.publishedAt,
				category,
				sentiment,
				imageUrl: article.imageUrl ?? null
			},
			update: {
				title: article.title,
				summary,
				content: article.content || summary,
				source: article.source,
				publishedAt: article.publishedAt,
				category,
				sentiment,
				imageUrl: article.imageUrl ?? null
			}
		});
		insertedOrUpdated += 1;
		if (isNew) {
			newCount += 1;
			if (!latestPublishedAt || article.publishedAt > latestPublishedAt) {
				latestPublishedAt = article.publishedAt;
			}
		}
	}

	logger.info("Ingest complete", { total: combined.length, unique: byUrl.size });
	if (newCount > 0) {
		broadcastNewArticles({
			count: newCount,
			latestPublishedAt: latestPublishedAt ? latestPublishedAt.toISOString() : undefined
		});
	}
	return { insertedOrUpdated };
}
