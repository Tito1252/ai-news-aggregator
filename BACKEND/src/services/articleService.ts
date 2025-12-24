import { prisma } from "../config/database";

export type ListArticlesOptions = {
	take: number;
	skip: number;
	category?: string;
	sentiment?: string;
	source?: string;
	search?: string;
};

export type CountNewArticlesOptions = {
	since: Date;
	category?: string;
	sentiment?: string;
	source?: string;
	search?: string;
};

export async function listArticles(options: ListArticlesOptions) {
	const search = options.search?.trim();
	const searchWhere = search
		? {
			OR: [
				{ title: { contains: search, mode: "insensitive" as const } },
				{ summary: { contains: search, mode: "insensitive" as const } },
				{ content: { contains: search, mode: "insensitive" as const } }
			]
		}
		: {};

	return prisma.article.findMany({
		where: {
			...(options.category ? { category: options.category } : {}),
			...(options.sentiment ? { sentiment: options.sentiment } : {}),
			...(options.source ? { source: options.source } : {}),
			...searchWhere
		},
		orderBy: { publishedAt: "desc" },
		take: options.take,
		skip: options.skip
	});
}

export async function countNewArticles(options: CountNewArticlesOptions): Promise<number> {
	const search = options.search?.trim();
	const searchWhere = search
		? {
			OR: [
				{ title: { contains: search, mode: "insensitive" as const } },
				{ summary: { contains: search, mode: "insensitive" as const } },
				{ content: { contains: search, mode: "insensitive" as const } }
			]
		}
		: {};

	return prisma.article.count({
		where: {
			createdAt: { gt: options.since },
			...(options.category ? { category: options.category } : {}),
			...(options.sentiment ? { sentiment: options.sentiment } : {}),
			...(options.source ? { source: options.source } : {}),
			...searchWhere
		}
	});
}

export async function getArticleById(id: string) {
	return prisma.article.findUnique({ where: { id } });
}
