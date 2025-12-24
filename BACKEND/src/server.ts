import http from "http";
import express from "express";
import cors from "cors";
import { PORT } from "./config/constants";
import { testDatabaseConnection } from "./config/database";
import { logger } from "./utils/logger";
import routes from "./routes";
import { errorHandler } from "./middleware/errorHandler";
import { startFetchNewsScheduler } from "./jobs/fetchNews";
import { initWs } from "./realtime/wsHub";
import { backfillCategoriesOnce } from "./jobs/backfillCategories";

async function bootstrap() {
	await testDatabaseConnection();

	const app = express();
	app.use(cors());
	app.use(express.json());

	app.get("/health", (_req, res) => {
		res.json({ ok: true });
	});

	app.use(routes);
	app.use(errorHandler);

	const server = http.createServer(app);
	initWs(server);

	server.listen(PORT, () => {
		logger.info(`Server listening on port ${PORT}`);
	});

	void backfillCategoriesOnce().catch((err) => {
		logger.warn("Category backfill failed", { error: String(err) });
	});

	startFetchNewsScheduler();
}

bootstrap().catch((err) => {
	logger.error("Failed to start server", { error: String(err) });
	process.exit(1);
});
