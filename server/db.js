const { DatabaseSync } = require("node:sqlite");
const path = require("path");

const DB_PATH = path.join(__dirname, "hotel.db");

function getDb() {
  return new DatabaseSync(DB_PATH);
}

function initDb() {
  const db = getDb();

  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS rooms (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      price INTEGER NOT NULL,
      capacity INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Available',
      floor INTEGER NOT NULL,
      amenities TEXT DEFAULT '',
      description TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      address TEXT DEFAULT '',
      id_proof TEXT DEFAULT '',
      points INTEGER NOT NULL DEFAULT 0,
      total_bookings INTEGER NOT NULL DEFAULT 0,
      total_spent INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL,
      room_id TEXT NOT NULL,
      check_in TEXT NOT NULL,
      check_out TEXT NOT NULL,
      guests INTEGER NOT NULL,
      total_price INTEGER NOT NULL,
      extra_charge INTEGER NOT NULL DEFAULT 0,
      special_requests TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Active',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      FOREIGN KEY (room_id) REFERENCES rooms(id)
    );

    CREATE TABLE IF NOT EXISTS meals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id TEXT NOT NULL,
      meal_type TEXT NOT NULL,
      meal_date TEXT NOT NULL,
      price INTEGER NOT NULL,
      FOREIGN KEY (booking_id) REFERENCES bookings(id)
    );

    CREATE TABLE IF NOT EXISTS housekeeping_staff (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT DEFAULT '',
      rooms_cleaned INTEGER NOT NULL DEFAULT 0,
      rooms_today INTEGER NOT NULL DEFAULT 0,
      earnings INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS cleaning_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      staff_id TEXT NOT NULL,
      room_id TEXT NOT NULL,
      notes TEXT DEFAULT '',
      cleaned_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (staff_id) REFERENCES housekeeping_staff(id)
    );

    CREATE TABLE IF NOT EXISTS maintenance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      room_id TEXT NOT NULL,
      issue TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'Normal',
      status TEXT NOT NULL DEFAULT 'Open',
      reported_at TEXT NOT NULL DEFAULT (datetime('now')),
      resolved_at TEXT,
      FOREIGN KEY (room_id) REFERENCES rooms(id)
    );

    CREATE TABLE IF NOT EXISTS spa_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id TEXT NOT NULL,
      service TEXT NOT NULL,
      booking_date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Confirmed',
      price INTEGER NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    );
  `);

  const roomCount = db.prepare("SELECT COUNT(*) as c FROM rooms").get().c;
  if (roomCount === 0) seedRoomsAndStaff(db);
  db.close();
}

function seedRoomsAndStaff(db) {
  const roomTypes = [
    { type: "Presidential Suite", price: 15000, capacity: 4, amenities: "King bed, Jacuzzi, City view, Butler service", description: "The pinnacle of luxury" },
    { type: "Suite", price: 8000, capacity: 4, amenities: "King bed, Living area, City view", description: "Spacious suite with premium amenities" },
    { type: "Deluxe", price: 5000, capacity: 3, amenities: "Queen bed, Work desk, Garden view", description: "Elegant room with modern comforts" },
    { type: "Couple", price: 3500, capacity: 2, amenities: "King bed, Romance package, Bath tub", description: "Perfect for couples" },
    { type: "Family", price: 6000, capacity: 6, amenities: "2 bedrooms, Kitchenette, Play area", description: "Spacious family accommodation" },
    { type: "Standard", price: 2500, capacity: 2, amenities: "Double bed, TV, Wi-Fi", description: "Comfortable and affordable" },
  ];

  const insertRoom = db.prepare(
    "INSERT INTO rooms (id, type, price, capacity, status, floor, amenities, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  );
  let roomId = 101;
  roomTypes.forEach(({ type, price, capacity, amenities, description }) => {
    for (let i = 0; i < 4; i++) {
      const floor = Math.ceil((roomId - 100) / 6);
      insertRoom.run(String(roomId), type, price, capacity, "Available", floor, amenities, description);
      roomId++;
    }
  });

  const insertStaff = db.prepare(
    "INSERT INTO housekeeping_staff (id, name, phone, rooms_cleaned, rooms_today, earnings) VALUES (?, ?, ?, ?, ?, ?)"
  );
  insertStaff.run("H001", "Ravi Kumar", "9876543001", 0, 0, 0);
  insertStaff.run("H002", "Sunita Devi", "9876543002", 0, 0, 0);
  insertStaff.run("H003", "Mohan Das", "9876543003", 0, 0, 0);
}

module.exports = { getDb, initDb };
