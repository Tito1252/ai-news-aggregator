import { Router } from "express";
import { deleteBookmarkById, getBookmarks, postBookmark } from "../controllers/bookmarkController";

const router = Router();

router.post("/", postBookmark);
router.get("/", getBookmarks);
router.delete("/:id", deleteBookmarkById);

export default router;
