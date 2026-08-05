# 🏨 Grandeur Hotel Management System — v2

Purple/Velvet/White theme. Full-stack: Node.js + Express + SQLite + React.

## 🚀 Quick Start

**Terminal 1 — Server:**
```bash
cd server
npm install
node index.js
```
Runs at http://localhost:5000

**Terminal 2 — Client:**
```bash
cd client
npm install
npm start
```
Opens at http://localhost:3000

## 🔑 Roles & Login

### Manager
- Click **Manager** on the role screen — goes straight to dashboard

### Guest (Customer Portal)
- Click **Guest Portal**
- **Register** a new account (name, phone, email) OR
- **Sign In** with your phone number if already registered
- Customer database starts **empty** — no demo data

### Housekeeping
- Click **Housekeeping** → select a staff member

## ✨ What's New in v2

- **Purple / Velvet / White** dark theme throughout
- **Empty customer database** — customers are added via the website only
- **Customer Login** — guests register/sign-in with phone number
- **Maintenance module** — report and resolve room issues (Manager)
- **Room Details** — amenities, description, status change from room cards
- **Booking Details** modal — special requests field
- **Customer Profile** — view, edit, delete with search
- **Leaderboard** on Housekeeping Stats
- **Presidential Suite** room type added
- **Progress bar** on Loyalty page showing next reward

## 🗄️ Reset Database

Delete `server/hotel.db` and restart the server.
