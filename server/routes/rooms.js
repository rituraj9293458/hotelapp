const express = require("express");
const router = express.Router();
const { getDb } = require("../db");

// GET all rooms (with optional filters)
router.get("/", (req, res) => {
  const db = getDb();
  const { type, status } = req.query;
  let query = "SELECT * FROM rooms";
  const params = [];
  const conditions = [];
  if (type && type !== "All") { conditions.push("type = ?"); params.push(type); }
  if (status && status !== "All") { conditions.push("status = ?"); params.push(status); }
  if (conditions.length) query += " WHERE " + conditions.join(" AND ");
  query += " ORDER BY CAST(id AS INTEGER)";
  const rooms = db.prepare(query).all(...params);
  db.close();
  res.json(rooms);
});

// GET single room
router.get("/:id", (req, res) => {
  const db = getDb();
  const room = db.prepare("SELECT * FROM rooms WHERE id = ?").get(req.params.id);
  db.close();
  if (!room) return res.status(404).json({ error: "Room not found" });
  res.json(room);
});

// PATCH update room status
router.patch("/:id/status", (req, res) => {
  const { status } = req.body;
  const validStatuses = ["Available", "Occupied", "Cleaning Required"];
  if (!validStatuses.includes(status)) return res.status(400).json({ error: "Invalid status" });
  const db = getDb();
  db.prepare("UPDATE rooms SET status = ? WHERE id = ?").run(status, req.params.id);
  const room = db.prepare("SELECT * FROM rooms WHERE id = ?").get(req.params.id);
  db.close();
  res.json(room);
});

module.exports = router;
