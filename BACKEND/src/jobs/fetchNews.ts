import { ENABLE_FETCH_JOB, FETCH_INTERVAL_MINUTES } from "../config/constants";
import { ingestLatestNews } from "../services/newsAggregator";
import { logger } from "../utils/logger";

export async function runFetchNewsOnce(): Promise<void> {
	const result = await ingestLatestNews();
	logger.info("Fetch news job finished", result);
}

export function startFetchNewsScheduler(): void {
	if (!ENABLE_FETCH_JOB) {
		logger.info("Fetch news job disabled (set ENABLE_FETCH_JOB=true to enable)");
		return;
	}

	const minutes = Number.isFinite(FETCH_INTERVAL_MINUTES) && FETCH_INTERVAL_MINUTES > 0 ? FETCH_INTERVAL_MINUTES : 60;
	const ms = minutes * 60_000;

	logger.info("Starting fetch news scheduler", { intervalMinutes: minutes });

	void runFetchNewsOnce().catch((err) => {
		logger.error("Fetch news job failed", { error: String(err) });
	});

	setInterval(() => {
		void runFetchNewsOnce().catch((err) => {
			logger.error("Fetch news job failed", { error: String(err) });
		});
	}, ms);
}

if (require.main === module) {
	const once = process.argv.includes("--once");
	if (once) {
		void runFetchNewsOnce().then(() => process.exit(0));
	} else {
		startFetchNewsScheduler();
	}
}
