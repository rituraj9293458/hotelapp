const express = require("express");
const router = express.Router();
const { getDb } = require("../db");

// GET full dashboard stats
router.get("/dashboard", (req, res) => {
  const db = getDb();

  const roomStats = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN status = 'Available' THEN 1 ELSE 0 END) as available,
      SUM(CASE WHEN status = 'Occupied' THEN 1 ELSE 0 END) as occupied,
      SUM(CASE WHEN status = 'Cleaning Required' THEN 1 ELSE 0 END) as cleaning
    FROM rooms
  `).get();

  const revenueStats = db.prepare(`
    SELECT
      COALESCE(SUM(total_price), 0) as total_revenue,
      COALESCE(SUM(extra_charge), 0) as extra_revenue,
      COUNT(*) as total_bookings,
      COALESCE(AVG(total_price), 0) as avg_booking_value
    FROM bookings
  `).get();

  const mealRevenue = db.prepare("SELECT COALESCE(SUM(price), 0) as total FROM meals").get();

  const popularRoom = db.prepare(`
    SELECT r.type, COUNT(*) as count
    FROM bookings b JOIN rooms r ON b.room_id = r.id
    WHERE b.status = 'Active'
    GROUP BY r.type ORDER BY count DESC LIMIT 1
  `).get();

  const repeatCustomers = db.prepare(
    "SELECT COUNT(*) as c FROM customers WHERE total_bookings > 1"
  ).get().c;

  const highValueCustomers = db.prepare(
    "SELECT COUNT(*) as c FROM customers WHERE total_spent > 50000"
  ).get().c;

  const recentBookings = db.prepare(`
    SELECT b.*, c.name as customer_name, r.type as room_type
    FROM bookings b
    LEFT JOIN customers c ON b.customer_id = c.id
    LEFT JOIN rooms r ON b.room_id = r.id
    ORDER BY b.id DESC LIMIT 5
  `).all();

  db.close();
  res.json({
    rooms: roomStats,
    revenue: { ...revenueStats, meal_revenue: mealRevenue.total },
    popular_room: popularRoom,
    repeat_customers: repeatCustomers,
    high_value_customers: highValueCustomers,
    recent_bookings: recentBookings,
  });
});

// GET revenue breakdown
router.get("/revenue", (req, res) => {
  const db = getDb();

  const byType = db.prepare(`
    SELECT r.type, COALESCE(SUM(b.total_price), 0) as revenue, COUNT(*) as bookings
    FROM bookings b JOIN rooms r ON b.room_id = r.id
    GROUP BY r.type ORDER BY revenue DESC
  `).all();

  const sources = db.prepare(`
    SELECT
      COALESCE(SUM(total_price), 0) as total,
      COALESCE(SUM(extra_charge), 0) as extra_charges
    FROM bookings
  `).get();

  const mealTotal = db.prepare("SELECT COALESCE(SUM(price), 0) as total FROM meals").get().total;
  const roomRev = sources.total - sources.extra_charges - mealTotal;

  const allBookings = db.prepare(`
    SELECT b.*, c.name as customer_name
    FROM bookings b LEFT JOIN customers c ON b.customer_id = c.id
    ORDER BY b.id DESC
  `).all();

  const bookingsWithMeals = allBookings.map(b => {
    const mealRev = db.prepare("SELECT COALESCE(SUM(price),0) as t FROM meals WHERE booking_id = ?").get(b.id).t;
    return { ...b, meal_revenue: mealRev, room_revenue: b.total_price - b.extra_charge - mealRev };
  });

  db.close();
  res.json({
    by_room_type: byType,
    sources: { room_revenue: roomRev, extra_charges: sources.extra_charges, meal_revenue: mealTotal, total: sources.total },
    bookings: bookingsWithMeals,
  });
});

module.exports = router;
