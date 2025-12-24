import { OPENAI_API_KEY } from "../config/constants";

function truncate(text: string, maxChars: number): string {
	if (text.length <= maxChars) return text;
	return text.slice(0, maxChars - 1).trimEnd() + "…";
}

export async function summarizeArticle(input: {
	title: string;
	content: string;
	source?: string;
}): Promise<string> {
	const fallback = truncate(input.content || input.title, 280);
	if (!OPENAI_API_KEY) return fallback;

	const prompt =
		"Summarize the article in 2-3 concise sentences. " +
		"Be factual, avoid hype, and keep it readable.";

	try {
		const response = await fetch("https://api.openai.com/v1/chat/completions", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${OPENAI_API_KEY}`
			},
			body: JSON.stringify({
				model: "gpt-4o-mini",
				temperature: 0.2,
				messages: [
					{ role: "system", content: "You are a helpful assistant." },
					{
						role: "user",
						content:
							`${prompt}\n\nTitle: ${input.title}\nSource: ${input.source ?? ""}\n\nContent:\n${truncate(input.content, 4000)}`
					}
				]
			})
		});

		if (!response.ok) return fallback;
		const data = (await response.json()) as any;
		const text = data?.choices?.[0]?.message?.content;
		if (typeof text !== "string" || !text.trim()) return fallback;
		return truncate(text.trim(), 500);
	} catch {
		return fallback;
	}
}
