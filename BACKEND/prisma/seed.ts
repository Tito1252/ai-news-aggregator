import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
	const articles = [
		{
			title: "AI News Digest: Sample Article 1",
			summary: "A short sample summary for local development.",
			content:
				"This is placeholder content used to verify Prisma, routes, and the database setup.",
			source: "Local Seed",
			url: "https://example.com/ai-news/sample-1",
			publishedAt: new Date("2025-12-24T10:00:00Z"),
			category: "AI",
			sentiment: "neutral",
			imageUrl: null
		},
		{
			title: "AI News Digest: Sample Article 2",
			summary: "Another sample entry to populate the list endpoint.",
			content:
				"Use this seeded row to confirm sorting by publishedAt and pagination via limit/offset.",
			source: "Local Seed",
			url: "https://example.com/ai-news/sample-2",
			publishedAt: new Date("2025-12-23T14:30:00Z"),
			category: "AI",
			sentiment: "positive",
			imageUrl: null
		},
		{
			title: "AI News Digest: Sample Article 3",
			summary: "Third sample entry.",
			content:
				"If you rerun the seed, it will upsert by url so you won't get duplicates.",
			source: "Local Seed",
			url: "https://example.com/ai-news/sample-3",
			publishedAt: new Date("2025-12-22T09:15:00Z"),
			category: "AI",
			sentiment: "negative",
			imageUrl: null
		}
	];

	for (const article of articles) {
		await prisma.article.upsert({
			where: { url: article.url },
			create: article,
			update: {
				title: article.title,
				summary: article.summary,
				content: article.content,
				source: article.source,
				publishedAt: article.publishedAt,
				category: article.category,
				sentiment: article.sentiment,
				imageUrl: article.imageUrl
			}
		});
	}

	const count = await prisma.article.count();
	console.log(`Seed complete. Article count: ${count}`);
}

main()
	.then(async () => {
		await prisma.$disconnect();
	})
	.catch(async (err) => {
		console.error("Seed failed", err);
		await prisma.$disconnect();
		process.exit(1);
	});
