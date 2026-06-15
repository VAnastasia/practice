import { Router } from "express";
import { db } from "../db.js";

export const directoriesRouter = Router();

// TODO: implement directory endpoints:
// directoriesRouter.get("/statuses", handler)
directoriesRouter.get('/statuses', async (req, res) => {
    const statuses = await db.prepare(
        'SELECT value, label FROM statuses ORDER BY sort_order'
    )
        .all();

    res.json({ success: true, data: statuses });
});


// directoriesRouter.get("/priorities", handler)
directoriesRouter.get('/priorities', async (req, res) => {
    const priorities = await db.prepare(
        'SELECT value, label FROM priorities ORDER BY sort_order'
    )
        .all();

    res.json({ success: true, data: priorities });
});