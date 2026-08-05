const express = require("express");
const router = express.Router();
const { getDb } = require("../db");

const SALARY_PER_ROOM = 100;

// GET all staff
router.get("/staff", (req, res) => {
  const db = getDb();
  const staff = db.prepare("SELECT * FROM housekeeping_staff ORDER BY id").all();
  db.close();
  res.json(staff);
});

// GET rooms that need cleaning
router.get("/tasks", (req, res) => {
  const db = getDb();
  const rooms = db.prepare(`
    SELECT r.*, b.id as booking_id, b.customer_id, c.name as guest_name
    FROM rooms r
    LEFT JOIN bookings b ON r.id = b.room_id AND b.status = 'NeedsCleaning'
    LEFT JOIN customers c ON b.customer_id = c.id
    WHERE r.status = 'Cleaning Required'
    ORDER BY r.floor, CAST(r.id AS INTEGER)
  `).all();
  db.close();
  res.json(rooms);
});

// POST mark room as cleaned
router.post("/clean/:roomId", (req, res) => {
  const { staff_id } = req.body;
  if (!staff_id) return res.status(400).json({ error: "staff_id required" });

  const db = getDb();
  const room = db.prepare("SELECT * FROM rooms WHERE id = ?").get(req.params.roomId);
  if (!room) { db.close(); return res.status(404).json({ error: "Room not found" }); }
  if (room.status !== "Cleaning Required") {
    db.close(); return res.status(400).json({ error: "Room does not need cleaning" });
  }

  try {
    db.exec('BEGIN TRANSACTION');
    db.prepare("UPDATE rooms SET status = 'Available' WHERE id = ?").run(req.params.roomId);
    db.prepare("UPDATE bookings SET status = 'CheckedOut' WHERE room_id = ? AND status = 'NeedsCleaning'")
      .run(req.params.roomId);
    db.prepare(`
      UPDATE housekeeping_staff
      SET rooms_cleaned = rooms_cleaned + 1,
          rooms_today = rooms_today + 1,
          earnings = earnings + ?
      WHERE id = ?
    `).run(SALARY_PER_ROOM, staff_id);
    db.prepare(
      "INSERT INTO cleaning_log (staff_id, room_id) VALUES (?, ?)"
    ).run(staff_id, req.params.roomId);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    db.close();
    return res.status(500).json({ error: "Transaction failed: " + err.message });
  }
  const staffMember = db.prepare("SELECT * FROM housekeeping_staff WHERE id = ?").get(staff_id);
  db.close();
  res.json({ message: "Room marked as clean", staff: staffMember });
});

// GET cleaning log
router.get("/log", (req, res) => {
  const db = getDb();
  const log = db.prepare(`
    SELECT cl.*, s.name as staff_name
    FROM cleaning_log cl
    LEFT JOIN housekeeping_staff s ON cl.staff_id = s.id
    ORDER BY cl.cleaned_at DESC
    LIMIT 50
  `).all();
  db.close();
  res.json(log);
});

module.exports = router;
