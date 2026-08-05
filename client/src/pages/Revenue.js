import React from "react";
import { api } from "../api";
import { Card, Metric, Table, StatBar, fmt, useAsync, PageHeader } from "../components/ui";

export default function Revenue() {
  const { data, loading } = useAsync(() => api.getRevenue(), []);
  if (loading || !data) return <div style={{ color: "var(--text3)", padding: "2rem", textAlign: "center" }}>Loading…</div>;

  const { by_room_type, sources, bookings } = data;
  const total = sources.total || 1;

  return (
    <div>
      <PageHeader title="Revenue Analytics" subtitle="Financial overview & breakdown" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: "1.5rem" }}>
        <Metric label="Total Revenue"  value={`₹${fmt(sources.total)}`}        color="var(--purple-light)" icon="₹" />
        <Metric label="Room Revenue"   value={`₹${fmt(sources.room_revenue)}`}  icon="⬡" />
        <Metric label="Meal Revenue"   value={`₹${fmt(sources.meal_revenue)}`}  color="var(--blue)"  icon="◉" />
        <Metric label="Extra Charges"  value={`₹${fmt(sources.extra_charges)}`} color="var(--amber)" icon="+" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: "1.5rem" }}>
        <Card>
          <div style={{ fontSize: 13, fontFamily: "Playfair Display,serif", color: "var(--purple-light)", marginBottom: "1.25rem", fontWeight: 600 }}>Revenue by Room Type</div>
          {by_room_type.length === 0
            ? <p style={{ color: "var(--text4)", fontSize: 13 }}>No revenue data yet.</p>
            : by_room_type.map(({ type, revenue }) => (
              <StatBar key={type} label={type} value={`₹${fmt(revenue)}`} max={total} />
            ))
          }
        </Card>
        <Card>
          <div style={{ fontSize: 13, fontFamily: "Playfair Display,serif", color: "var(--purple-light)", marginBottom: "1.25rem", fontWeight: 600 }}>Revenue Sources</div>
          {[
            ["Room Charges",     sources.room_revenue,   "var(--purple-light)"],
            ["Extra Guest Fees", sources.extra_charges,  "var(--amber)"],
            ["Food & Meals",     sources.meal_revenue,   "var(--blue)"],
          ].map(([l, a, col]) => (
            <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
              <span style={{ color: "var(--text3)" }}>{l}</span>
              <span style={{ color: col, fontWeight: 600 }}>₹{fmt(a)}</span>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 12, fontWeight: 700, fontSize: 15 }}>
            <span style={{ color: "var(--text)" }}>Grand Total</span>
            <span style={{ color: "var(--purple-light)" }}>₹{fmt(sources.total)}</span>
          </div>
        </Card>
      </div>

      <Card>
        <div style={{ fontSize: 13, fontFamily: "Playfair Display,serif", color: "var(--purple-light)", marginBottom: "1.25rem", fontWeight: 600 }}>Booking Revenue Report</div>
        {bookings.length === 0
          ? <p style={{ color: "var(--text4)", fontSize: 13, padding: "1rem 0" }}>No bookings recorded yet.</p>
          : (
            <Table
              cols={["Booking", "Guest", "Room", "Room Rev", "Extra", "Meals", "Total"]}
              rows={bookings.map(b => [
                <span style={{ fontFamily: "monospace", fontSize: 11, color: "var(--purple-light)" }}>{b.id}</span>,
                b.customer_name, `#${b.room_id}`,
                `₹${fmt(b.room_revenue)}`,
                `₹${fmt(b.extra_charge)}`,
                `₹${fmt(b.meal_revenue)}`,
                <strong style={{ color: "var(--purple-light)" }}>₹{fmt(b.total_price)}</strong>
              ])}
            />
          )
        }
      </Card>
    </div>
  );
}
