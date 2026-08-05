const express = require("express");
const router = express.Router();
const { getDb } = require("../db");

router.get("/", (req, res) => {
  const db = getDb();
  const issues = db.prepare(`
    SELECT m.*, r.type as room_type
    FROM maintenance m LEFT JOIN rooms r ON m.room_id = r.id
    ORDER BY CASE m.priority WHEN 'Urgent' THEN 1 WHEN 'High' THEN 2 WHEN 'Normal' THEN 3 ELSE 4 END, m.reported_at DESC
  `).all();
  db.close();
  res.json(issues);
});

router.post("/", (req, res) => {
  const { room_id, issue, priority } = req.body;
  if (!room_id || !issue) return res.status(400).json({ error: "room_id and issue required" });
  const db = getDb();
  const result = db.prepare(
    "INSERT INTO maintenance (room_id, issue, priority) VALUES (?, ?, ?)"
  ).run(room_id, issue, priority || "Normal");
  const record = db.prepare("SELECT m.*, r.type as room_type FROM maintenance m LEFT JOIN rooms r ON m.room_id = r.id WHERE m.id = ?").get(result.lastInsertRowid);
  db.close();
  res.status(201).json(record);
});

router.patch("/:id/resolve", (req, res) => {
  const db = getDb();
  db.prepare("UPDATE maintenance SET status = 'Resolved', resolved_at = datetime('now') WHERE id = ?").run(req.params.id);
  const record = db.prepare("SELECT * FROM maintenance WHERE id = ?").get(req.params.id);
  db.close();
  res.json(record);
});

module.exports = router;
