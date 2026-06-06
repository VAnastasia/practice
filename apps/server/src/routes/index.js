import { Router } from "express";
import { commentsRouter } from "./comments.js";
import { directoriesRouter } from "./directories.js";
import { historyRouter } from "./history.js";
import { requestsRouter } from "./requests.js";

export const router = Router();

router.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

router.use("/", requestsRouter);
router.use("/", commentsRouter);
router.use("/", historyRouter);
router.use("/", directoriesRouter);
