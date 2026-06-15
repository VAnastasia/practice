import { Router } from "express";
import { db } from "../db.js";

export const requestsRouter = Router();

// TODO: implement requests endpoints:
requestsRouter.get("/requests", (req, res) => {
    const requests = db.prepare(
        `SELECT id, client_name, contact, title, description, status, priority, created_at, updated_at 
        FROM requests`
    ).all();

    res.json({ success: true, data: requests });
});
// requestsRouter.get("/requests/:id", handler)
// requestsRouter.post("/requests", handler)
// requestsRouter.put("/requests/:id", handler)
// requestsRouter.patch("/requests/:id/status", handler)
// requestsRouter.delete("/requests/:id", handler)
