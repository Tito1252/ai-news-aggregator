export interface Article {
	id: string;
	title: string;
	summary: string;
	content: string;
	source: string;
	url: string;
	publishedAt: Date;
	category: string;
	sentiment: string | null;
	imageUrl: string | null;
	createdAt: Date;
	updatedAt: Date;
}
