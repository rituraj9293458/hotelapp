const express = require("express");
const cors = require("cors");
const { initDb } = require("./db");

initDb();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/rooms", require("./routes/rooms"));
app.use("/api/customers", require("./routes/customers"));
app.use("/api/bookings", require("./routes/bookings"));
app.use("/api/meals", require("./routes/meals"));
app.use("/api/housekeeping", require("./routes/housekeeping"));
app.use("/api/analytics", require("./routes/analytics"));
app.use("/api/maintenance", require("./routes/maintenance"));
app.use("/api/spa", require("./routes/spa"));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🏨  Grandeur Hotel Server running on http://localhost:${PORT}\n`);
});
