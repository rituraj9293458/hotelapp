const express = require("express");
const router = express.Router();
const { getDb } = require("../db");

function calcNights(checkIn, checkOut) {
  return Math.max(1, Math.ceil((new Date(checkOut) - new Date(checkIn)) / 86400000));
}

function genBookingId(db) {
  const count = db.prepare("SELECT COUNT(*) as c FROM bookings").get().c;
  return "B" + String(count + 1).padStart(3, "0");
}

router.get("/", (req, res) => {
  const db = getDb();
  const bookings = db.prepare(`
    SELECT b.*, c.name as customer_name, r.type as room_type, r.price as room_price
    FROM bookings b
    LEFT JOIN customers c ON b.customer_id = c.id
    LEFT JOIN rooms r ON b.room_id = r.id
    ORDER BY b.created_at DESC
  `).all();
  const result = bookings.map(b => {
    const meals = db.prepare("SELECT * FROM meals WHERE booking_id = ?").all(b.id);
    return { ...b, meals };
  });
  db.close();
  res.json(result);
});

router.get("/customer/:customerId", (req, res) => {
  const db = getDb();
  const bookings = db.prepare(`
    SELECT b.*, r.type as room_type, r.price as room_price
    FROM bookings b LEFT JOIN rooms r ON b.room_id = r.id
    WHERE b.customer_id = ? ORDER BY b.created_at DESC
  `).all(req.params.customerId);
  const result = bookings.map(b => {
    const meals = db.prepare("SELECT * FROM meals WHERE booking_id = ?").all(b.id);
    return { ...b, meals };
  });
  db.close();
  res.json(result);
});

router.post("/", (req, res) => {
  const { customer_id, room_id, check_in, check_out, guests, special_requests } = req.body;
  if (!customer_id || !room_id || !check_in || !check_out || !guests)
    return res.status(400).json({ error: "Missing required fields" });

  const db = getDb();
  const room = db.prepare("SELECT * FROM rooms WHERE id = ?").get(room_id);
  if (!room) { db.close(); return res.status(404).json({ error: "Room not found" }); }
  if (room.status !== "Available") { db.close(); return res.status(409).json({ error: "Room is not available" }); }

  const overlap = db.prepare(`
    SELECT id FROM bookings WHERE room_id = ? AND status = 'Active'
    AND check_in < ? AND check_out > ?
  `).get(room_id, check_out, check_in);
  if (overlap) { db.close(); return res.status(409).json({ error: "Room already booked for these dates" }); }

  const nights = calcNights(check_in, check_out);
  const extra_charge = Math.max(0, guests - room.capacity) * 800 * nights;
  const total_price = room.price * nights + extra_charge;
  const points_earned = Math.floor(total_price / 100);
  const id = genBookingId(db);

  try {
    db.exec('BEGIN TRANSACTION');
    db.prepare(`INSERT INTO bookings (id, customer_id, room_id, check_in, check_out, guests, total_price, extra_charge, special_requests, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active')`
    ).run(id, customer_id, room_id, check_in, check_out, guests, total_price, extra_charge, special_requests || "");
    db.prepare("UPDATE rooms SET status = 'Occupied' WHERE id = ?").run(room_id);
    db.prepare(`UPDATE customers SET points = points + ?, total_bookings = total_bookings + 1, total_spent = total_spent + ? WHERE id = ?`
    ).run(points_earned, total_price, customer_id);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    db.close();
    return res.status(500).json({ error: "Transaction failed: " + err.message });
  }
  const booking = db.prepare("SELECT * FROM bookings WHERE id = ?").get(id);
  db.close();
  res.status(201).json({ ...booking, points_earned, meals: [] });
});

router.post("/:id/checkout", (req, res) => {
  const db = getDb();
  const booking = db.prepare("SELECT * FROM bookings WHERE id = ?").get(req.params.id);
  if (!booking) { db.close(); return res.status(404).json({ error: "Booking not found" }); }
  if (booking.status !== "Active") { db.close(); return res.status(400).json({ error: "Booking is not active" }); }
  db.prepare("UPDATE bookings SET status = 'NeedsCleaning' WHERE id = ?").run(booking.id);
  db.prepare("UPDATE rooms SET status = 'Cleaning Required' WHERE id = ?").run(booking.room_id);
  db.close();
  res.json({ message: "Checked out successfully" });
});

module.exports = router;
