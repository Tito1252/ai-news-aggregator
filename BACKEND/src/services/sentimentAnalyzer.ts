export type Sentiment = "positive" | "negative" | "neutral";

const POSITIVE = new Set([
	"improve",
	"improves",
	"improved",
	"breakthrough",
	"win",
	"wins",
	"success",
	"successful",
	"great",
	"faster",
	"efficient",
	"best",
	"state-of-the-art"
]);

const NEGATIVE = new Set([
	"risk",
	"risks",
	"issue",
	"issues",
	"problem",
	"problems",
	"fail",
	"fails",
	"failed",
	"bug",
	"bugs",
	"harm",
	"harmful",
	"vulnerability",
	"vulnerabilities"
]);

function tokenize(text: string): string[] {
	return text
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, " ")
		.split(/\s+/)
		.filter(Boolean);
}

export function analyzeSentiment(text: string): Sentiment {
	const tokens = tokenize(text);
	let score = 0;
	for (const token of tokens) {
		if (POSITIVE.has(token)) score += 1;
		if (NEGATIVE.has(token)) score -= 1;
	}
	if (score >= 2) return "positive";
	if (score <= -2) return "negative";
	return "neutral";
}
