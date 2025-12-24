import { Router } from "express";
import { getArticle, getArticles, getNewArticlesCount } from "../controllers/articleController";

const router = Router();

router.get("/", getArticles);
router.get("/new-count", getNewArticlesCount);
router.get("/:id", getArticle);

export default router;
