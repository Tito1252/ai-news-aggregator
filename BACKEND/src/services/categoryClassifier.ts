export type ArticleCategory = "AI" | "ML" | "Research" | "Industry";

function includesAny(haystack: string, needles: string[]): boolean {
	for (const n of needles) {
		if (haystack.includes(n)) return true;
	}
	return false;
}

export function classifyCategory(params: {
	title: string;
	summary?: string;
	content?: string;
	source?: string;
}): ArticleCategory {
	const text = `${params.title}\n${params.summary ?? ""}\n${params.content ?? ""}`.toLowerCase();
	const source = (params.source ?? "").toLowerCase();

	// Strong source signals
	if (source.includes("arxiv")) return "Research";
	if (source.includes("reddit:r/machinelearning")) return "ML";

	const research = [
		"arxiv",
		"paper",
		"preprint",
		"benchmark",
		"dataset",
		"ablation",
		"we propose",
		"we introduce",
		"state-of-the-art",
		"sota",
		"neurips",
		"icml",
		"iclr",
		"acl",
		"emnlp",
		"cvpr",
		"workshop",
		"proceedings",
		"doi:"
	];

	const industry = [
		"funding",
		"seed round",
		"series a",
		"series b",
		"series c",
		"raises",
		"raised",
		"acquires",
		"acquired",
		"acquisition",
		"partnership",
		"partners with",
		"launches",
		"launched",
		"releases",
		"released",
		"announces",
		"announced",
		"product",
		"pricing",
		"enterprise",
		"customers",
		"startup",
		"valuation",
		"ipo"
	];

	const ml = [
		"machine learning",
		"pytorch",
		"tensorflow",
		"scikit",
		"sklearn",
		"hugging face",
		"transformer",
		"diffusion",
		"fine-tune",
		"fine tuning",
		"lora",
		"rlhf",
		"inference",
		"training",
		"quantization",
		"embedding",
		"vector database",
		"cuda",
		"gpu"
	];

	// Priority order: Research > Industry > ML > AI
	if (includesAny(text, research)) return "Research";
	if (includesAny(text, industry)) return "Industry";
	if (includesAny(text, ml)) return "ML";
	return "AI";
}
