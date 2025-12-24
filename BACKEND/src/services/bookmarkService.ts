import { prisma } from "../config/database";

export async function createBookmark(params: { articleId: string; userId: string | null }) {
	const existing = await prisma.bookmark.findFirst({
		where: { articleId: params.articleId, userId: params.userId },
		include: { article: true }
	});
	if (existing) return existing;

	return prisma.bookmark.create({
		data: { articleId: params.articleId, userId: params.userId },
		include: { article: true }
	});
}

export async function listBookmarks(params: { userId: string | null }) {
	return prisma.bookmark.findMany({
		where: { userId: params.userId },
		orderBy: { createdAt: "desc" },
		include: { article: true }
	});
}

export async function deleteBookmark(params: { id: string }) {
	return prisma.bookmark.delete({ where: { id: params.id } });
}
