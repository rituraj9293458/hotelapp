# Grandeur Hotel

Grandeur Hotel is a full-stack hotel management platform built to simulate the operations of a modern luxury hotel. The application provides dedicated workflows for hotel managers, guests, and housekeeping staff while delivering a premium user experience through an elegant glassmorphism interface.

The project was built to understand how real-world hospitality software manages room bookings, customer services, staff operations, and transactional database integrity. Rather than focusing only on CRUD operations, Grandeur Hotel introduces role-based workflows, transactional booking logic, and premium UI/UX principles.

---

# Features

## Role-Based Access

The application provides three dedicated portals, each designed for a specific user role.

### Manager Portal

- View hotel statistics
- Manage room inventory
- Handle guest bookings
- Track hotel revenue
- Monitor occupancy
- Manage hotel operations

---

### Guest Portal

Guests can:

- Browse available rooms
- Make room reservations
- Order room service
- Access the Spa & Wellness portal
- View booking history
- Cancel reservations

---

### Housekeeping Portal

Housekeeping staff can:

- View rooms assigned for cleaning
- Mark rooms as cleaned
- Track completed tasks
- View daily earnings calculated per cleaned room

---

# Spa & Wellness Module

A dedicated luxury spa booking system was implemented as an independent guest feature.

Guests can:

- Browse available spa services
- Book wellness sessions
- Select preferred dates and times
- View upcoming appointments
- Cancel existing bookings

Example services include:

- Deep Tissue Massage
- Aromatherapy
- Hot Stone Therapy
- Relaxation Packages

---

# Automated Booking System

The booking workflow goes beyond simple CRUD operations.

Every booking performs multiple validation steps:

- Verify room availability
- Create booking
- Mark room as occupied
- Update customer loyalty points
- Save transaction history

All operations execute inside SQL transactions.

If any operation fails, the database automatically performs a rollback to preserve data integrity.

---

# Luxury User Interface

Grandeur Hotel was designed with a premium visual identity inspired by luxury hotel brands.

Highlights include:

- Glassmorphism interface
- Velvet and gold color palette
- Gradient typography
- Frosted glass cards
- Smooth hover animations
- Responsive layouts
- Elegant typography using Google Fonts

The interface focuses on creating an immersive user experience rather than a traditional business dashboard.

---

# Toast Notification System

Instead of intrusive browser alerts, the application uses a custom notification system.

Features include:

- Success notifications
- Error notifications
- Automatic dismissal
- Smooth animations
- Glassmorphism styling
- Color-coded feedback

---

# Responsive Design

The application has been designed to work across different screen sizes with responsive layouts and adaptive components.

---

# Technology Stack

## Frontend

- React.js
- JavaScript
- Vanilla CSS
- Google Fonts

---

## Backend

- Node.js
- Express.js

---

## Database

- SQLite
- Native `node:sqlite` module

Using Node's built-in SQLite implementation removes the need for external native dependencies while providing a lightweight and fast embedded database solution.

---

## Development Tools

- Git
- GitHub
- VS Code
- Postman

---

# Project Structure

```
Grandeur Hotel
│
├── client/
│   ├── components/
│   ├── pages/
│   ├── styles/
│   └── App.js
│
├── server/
│   ├── routes/
│   ├── database/
│   ├── controllers/
│   └── server.js
│
└── README.md
```

---

# Current Workflow

1. User logs into the application.
2. The appropriate portal is loaded based on the user's role.
3. Guests can reserve rooms and spa sessions.
4. Managers oversee hotel operations and analytics.
5. Housekeeping staff update room cleaning status.
6. Booking operations are validated using SQL transactions to ensure consistency.
7. The database updates room availability, bookings, and customer records.

---

# What I Learned

Building Grandeur Hotel helped me gain practical experience with:

- React component architecture
- REST API development
- Express.js routing
- SQLite database management
- SQL transactions
- Role-based application design
- State management
- Responsive UI development
- Glassmorphism design principles
- Backend validation
- Error handling
- Full-stack application architecture

---

# Future Improvements

This project continues to evolve. Planned enhancements include:

- JWT authentication
- Online payment gateway integration
- Email booking confirmations
- QR-code based check-in
- Admin analytics dashboard
- Dynamic room pricing
- Loyalty rewards system
- Inventory management
- Staff scheduling
- Real-time room availability
- WebSocket notifications
- Cloud database deployment
- Docker support
- CI/CD pipeline
- Automated testing
- Mobile-friendly Progressive Web App (PWA)

---

# Running the Project

Clone the repository:

```bash
git clone https://github.com/rituraj9293458/<repository-name>.git
```

Install frontend dependencies:

```bash
cd client
npm install
```

Install backend dependencies:

```bash
cd ../server
npm install
```

Start the backend:

```bash
npm start
```

Start the frontend:

```bash
cd ../client
npm start
```

---

# Design Philosophy

Grandeur Hotel was built with the goal of combining elegant design with practical hotel management workflows. Instead of creating a simple CRUD application, the project focuses on simulating realistic hotel operations while delivering a polished user experience inspired by luxury hospitality brands.

---

# Acknowledgements

This project was developed as a learning experience to explore full-stack web development, database transactions, responsive UI design, and real-world business workflows within the hospitality domain.
