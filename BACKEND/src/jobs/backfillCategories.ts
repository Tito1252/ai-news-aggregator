import { prisma } from "../config/database";
import { logger } from "../utils/logger";
import { classifyCategory } from "../services/categoryClassifier";

export async function backfillCategoriesOnce(): Promise<void> {
	// Keep it safe/fast: only reclassify rows still using the default category.
	const articles = await prisma.article.findMany({
		where: { category: "AI" },
		select: {
			id: true,
			title: true,
			summary: true,
			content: true,
			source: true,
			category: true,
		},
	});

	let updated = 0;
	for (const a of articles) {
		const next = classifyCategory({
			title: a.title,
			summary: a.summary,
			content: a.content,
			source: a.source,
		});

		if (a.category === next) continue;

		await prisma.article.update({
			where: { id: a.id },
			data: { category: next },
		});
		updated += 1;
	}

	logger.info("Category backfill complete", { total: articles.length, updated });
}
