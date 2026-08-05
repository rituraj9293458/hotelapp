import React from "react";
import { api } from "../api";
import { Card, Metric, Table, Badge, StatBar, fmt, useAsync, PageHeader } from "../components/ui";

export default function Dashboard() {
  const { data, loading } = useAsync(() => api.getDashboard(), []);
  if (loading || !data) return <div style={{ color: "var(--text3)", padding: "2rem", textAlign: "center" }}>Loading dashboard…</div>;

  const { rooms, revenue, popular_room, repeat_customers, high_value_customers, recent_bookings } = data;

  return (
    <div>
      <PageHeader title="Operations Dashboard" subtitle={`Today — ${new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}`} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: "1.25rem" }}>
        <Metric label="Total Rooms"    value={rooms.total}     icon="⬡" />
        <Metric label="Occupied"       value={rooms.occupied}  color="var(--red)"   icon="🔴" />
        <Metric label="Available"      value={rooms.available} color="var(--green)" icon="✓" />
        <Metric label="Needs Cleaning" value={rooms.cleaning}  color="var(--amber)" icon="✦" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: "1.75rem" }}>
        <Metric label="Total Revenue"   value={`₹${fmt(revenue.total_revenue)}`} color="var(--purple-light)" icon="₹" />
        <Metric label="Active Bookings" value={revenue.total_bookings} icon="📋" />
        <Metric label="Repeat Guests"   value={repeat_customers} color="var(--pink)" icon="★" />
        <Metric label="High-Value Guests" value={high_value_customers} color="var(--amber)" icon="◈" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: "1.5rem" }}>
        <Card>
          <div style={{ fontSize: 13, fontFamily: "Playfair Display,serif", color: "var(--purple-light)", marginBottom: "1.25rem", fontWeight: 600 }}>Manager Insights</div>
          {[
            ["Most Popular Room",   popular_room ? `${popular_room.type} (${popular_room.count} bookings)` : "—"],
            ["Occupancy Rate",      `${rooms.total ? Math.round((rooms.occupied / rooms.total) * 100) : 0}%`],
            ["Avg Booking Value",   `₹${fmt(Math.round(revenue.avg_booking_value))}`],
            ["High-Value Guests",   high_value_customers],
            ["Repeat Customers",    repeat_customers],
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
              <span style={{ color: "var(--text3)" }}>{k}</span>
              <span style={{ fontWeight: 500, color: "var(--text)" }}>{v}</span>
            </div>
          ))}
        </Card>

        <Card>
          <div style={{ fontSize: 13, fontFamily: "Playfair Display,serif", color: "var(--purple-light)", marginBottom: "1.25rem", fontWeight: 600 }}>Room Occupancy</div>
          <StatBar label="Available"      value={rooms.available} max={rooms.total} color="var(--green)" />
          <StatBar label="Occupied"       value={rooms.occupied}  max={rooms.total} color="var(--red)" />
          <StatBar label="Needs Cleaning" value={rooms.cleaning}  max={rooms.total} color="var(--amber)" />
          <div style={{ marginTop: "1.25rem", padding: "12px", background: "var(--surface2)", borderRadius: 10, textAlign: "center" }}>
            <div style={{ fontSize: 32, fontFamily: "Playfair Display,serif", fontWeight: 700, color: "var(--purple-light)" }}>
              {rooms.total ? Math.round((rooms.occupied / rooms.total) * 100) : 0}%
            </div>
            <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 4 }}>Current Occupancy Rate</div>
          </div>
        </Card>
      </div>

      <Card>
        <div style={{ fontSize: 13, fontFamily: "Playfair Display,serif", color: "var(--purple-light)", marginBottom: "1.25rem", fontWeight: 600 }}>Recent Bookings</div>
        <Table
          cols={["ID", "Guest", "Room Type", "Check-In", "Check-Out", "Amount", "Status"]}
          rows={recent_bookings.map(b => [
            <span style={{ fontFamily: "monospace", fontSize: 12, color: "var(--purple-light)" }}>{b.id}</span>,
            b.customer_name, b.room_type, b.check_in, b.check_out,
            <strong style={{ color: "var(--purple-light)" }}>₹{fmt(b.total_price)}</strong>,
            <Badge type={b.status === "Active" ? "active" : b.status === "CheckedOut" ? "available" : "cleaning"}>{b.status}</Badge>
          ])}
        />
      </Card>
    </div>
  );
}
