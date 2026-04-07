import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool, { initDb, seedIfEmpty } from "./db.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get("/api/posts", async (_req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        p.id,
        p.title,
        p.description,
        p.category,
        p.image_url AS "imageUrl",
        p.link_url  AS "linkUrl",
        p.submitted_by AS "submittedBy",
        p.created_at AS "createdAt",
        COALESCE(json_agg(v.rating) FILTER (WHERE v.rating IS NOT NULL), '[]') AS ratings
      FROM posts p
      LEFT JOIN votes v ON v.post_id = p.id
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error("GET /api/posts error:", err);
    res.status(500).json({ error: "Failed to load posts" });
  }
});

app.post("/api/posts", async (req, res) => {
  try {
    const { title, description, category, imageUrl, linkUrl, submittedBy } = req.body;
    if (!title || !description || !submittedBy) {
      return res.status(400).json({ error: "title, description, and submittedBy are required" });
    }
    const id = `post-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    await pool.query(
      `INSERT INTO posts (id, title, description, category, image_url, link_url, submitted_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [id, title, description, category || "OTHER", imageUrl || "", linkUrl || "", submittedBy]
    );
    res.status(201).json({ id });
  } catch (err) {
    console.error("POST /api/posts error:", err);
    res.status(500).json({ error: "Failed to create post" });
  }
});

app.post("/api/posts/:id/vote", async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, voterId } = req.body;
    if (!rating || rating < 1 || rating > 5 || !voterId) {
      return res.status(400).json({ error: "rating (1-5) and voterId required" });
    }
    await pool.query(
      `INSERT INTO votes (post_id, voter_id, rating) VALUES ($1,$2,$3)
       ON CONFLICT (post_id, voter_id) DO NOTHING`,
      [id, voterId, rating]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error("POST /api/posts/:id/vote error:", err);
    res.status(500).json({ error: "Failed to vote" });
  }
});

app.get("/api/votes/:voterId", async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT post_id AS "postId", rating FROM votes WHERE voter_id = $1`,
      [req.params.voterId]
    );
    const map = {};
    for (const r of rows) map[r.postId] = r.rating;
    res.json(map);
  } catch (err) {
    console.error("GET /api/votes error:", err);
    res.status(500).json({ error: "Failed to load votes" });
  }
});

async function start() {
  await initDb();
  await seedIfEmpty();
  app.listen(PORT, () => {
    console.log(`Slopocalypse API running on http://localhost:${PORT}`);
  });
}

start();
