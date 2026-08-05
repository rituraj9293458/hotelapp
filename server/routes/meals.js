const express = require("express");
const router = express.Router();
const { getDb } = require("../db");

const MEAL_PRICES = { Lunch: 400, Dinner: 600 };

// GET meals for a booking
router.get("/booking/:bookingId", (req, res) => {
  const db = getDb();
  const meals = db.prepare("SELECT * FROM meals WHERE booking_id = ?").all(req.params.bookingId);
  db.close();
  res.json(meals);
});

// POST add meal to booking
router.post("/", (req, res) => {
  const { booking_id, meal_type, dates } = req.body;
  // dates: array of date strings e.g. ["2024-01-10","2024-01-11"]
  if (!booking_id || !meal_type || !dates || !dates.length) {
    return res.status(400).json({ error: "booking_id, meal_type, dates[] required" });
  }
  if (!MEAL_PRICES[meal_type]) {
    return res.status(400).json({ error: "meal_type must be Lunch or Dinner" });
  }

  const db = getDb();
  const booking = db.prepare("SELECT * FROM bookings WHERE id = ?").get(booking_id);
  if (!booking) { db.close(); return res.status(404).json({ error: "Booking not found" }); }
  if (booking.status !== "Active") { db.close(); return res.status(400).json({ error: "Can only add meals to active bookings" }); }

  const pricePerDay = MEAL_PRICES[meal_type];
  const totalMealPrice = pricePerDay * dates.length;

  try {
    db.exec('BEGIN TRANSACTION');
    const insert = db.prepare(
      "INSERT INTO meals (booking_id, meal_type, meal_date, price) VALUES (?, ?, ?, ?)"
    );
    dates.forEach(date => insert.run(booking_id, meal_type, date, pricePerDay));
    db.prepare("UPDATE bookings SET total_price = total_price + ? WHERE id = ?")
      .run(totalMealPrice, booking_id);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    db.close();
    return res.status(500).json({ error: "Transaction failed: " + err.message });
  }
  const meals = db.prepare("SELECT * FROM meals WHERE booking_id = ?").all(booking_id);
  db.close();
  res.status(201).json({ meals, total_meal_price: totalMealPrice });
});

module.exports = router;
