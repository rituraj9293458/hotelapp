const express = require("express");
const router = express.Router();
const { getDb } = require("../db");

router.get("/", (req, res) => {
  const db = getDb();
  const customers = db.prepare("SELECT * FROM customers ORDER BY created_at DESC").all();
  db.close();
  res.json(customers);
});

router.get("/:id", (req, res) => {
  const db = getDb();
  const customer = db.prepare("SELECT * FROM customers WHERE id = ?").get(req.params.id);
  db.close();
  if (!customer) return res.status(404).json({ error: "Customer not found" });
  res.json(customer);
});

router.post("/", (req, res) => {
  const { name, phone, email, address, id_proof } = req.body;
  if (!name || !phone || !email) return res.status(400).json({ error: "name, phone, email required" });
  const db = getDb();
  const count = db.prepare("SELECT COUNT(*) as c FROM customers").get().c;
  const id = "C" + String(count + 1).padStart(3, "0");
  db.prepare(
    "INSERT INTO customers (id, name, phone, email, address, id_proof, points, total_bookings, total_spent) VALUES (?, ?, ?, ?, ?, ?, 0, 0, 0)"
  ).run(id, name, phone, email, address || "", id_proof || "");
  const customer = db.prepare("SELECT * FROM customers WHERE id = ?").get(id);
  db.close();
  res.status(201).json(customer);
});

router.put("/:id", (req, res) => {
  const { name, phone, email, address, id_proof } = req.body;
  const db = getDb();
  db.prepare(
    "UPDATE customers SET name=?, phone=?, email=?, address=?, id_proof=? WHERE id=?"
  ).run(name, phone, email, address || "", id_proof || "", req.params.id);
  const customer = db.prepare("SELECT * FROM customers WHERE id = ?").get(req.params.id);
  db.close();
  res.json(customer);
});

router.delete("/:id", (req, res) => {
  const db = getDb();
  const bookings = db.prepare("SELECT COUNT(*) as c FROM bookings WHERE customer_id = ? AND status = 'Active'").get(req.params.id);
  if (bookings.c > 0) { db.close(); return res.status(400).json({ error: "Cannot delete customer with active bookings" }); }
  db.prepare("DELETE FROM customers WHERE id = ?").run(req.params.id);
  db.close();
  res.json({ message: "Customer deleted" });
});

router.patch("/:id/points", (req, res) => {
  const { delta } = req.body;
  const db = getDb();
  const customer = db.prepare("SELECT * FROM customers WHERE id = ?").get(req.params.id);
  if (!customer) { db.close(); return res.status(404).json({ error: "Not found" }); }
  const newPoints = Math.max(0, customer.points + delta);
  db.prepare("UPDATE customers SET points = ? WHERE id = ?").run(newPoints, req.params.id);
  const updated = db.prepare("SELECT * FROM customers WHERE id = ?").get(req.params.id);
  db.close();
  res.json(updated);
});

module.exports = router;
