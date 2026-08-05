const express = require("express");
const router = express.Router();
const { getDb } = require("../db");

router.get("/:customerId", (req, res) => {
  const db = getDb();
  const bookings = db.prepare("SELECT * FROM spa_bookings WHERE customer_id = ? ORDER BY booking_date DESC").all(req.params.customerId);
  db.close();
  res.json(bookings);
});

router.post("/", (req, res) => {
  const { customer_id, service, booking_date, time_slot, price } = req.body;
  if (!customer_id || !service || !booking_date || !time_slot) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  const db = getDb();
  const result = db.prepare(
    "INSERT INTO spa_bookings (customer_id, service, booking_date, time_slot, price) VALUES (?, ?, ?, ?, ?)"
  ).run(customer_id, service, booking_date, time_slot, price || 0);
  
  const newBooking = db.prepare("SELECT * FROM spa_bookings WHERE id = ?").get(result.lastInsertRowid);
  db.close();
  res.status(201).json(newBooking);
});

router.patch("/:id/cancel", (req, res) => {
  const db = getDb();
  db.prepare("UPDATE spa_bookings SET status = 'Cancelled' WHERE id = ?").run(req.params.id);
  db.close();
  res.json({ message: "Booking cancelled" });
});

module.exports = router;
