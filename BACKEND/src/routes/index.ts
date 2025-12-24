import { Router } from "express";
import articlesRouter from "./articles";
import bookmarksRouter from "./bookmarks";

const router = Router();

router.use("/articles", articlesRouter);
router.use("/bookmarks", bookmarksRouter);

export default router;
