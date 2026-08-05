import React from "react";
import { api } from "../api";
import { Card, Badge, fmt, useAsync } from "../components/ui";

export default function MyBookings({ customerId }) {
  const { data: bookings, loading } = useAsync(() => api.getMyBookings(customerId), [customerId]);

  if (loading) return <div style={{ color: "var(--text3)", padding: "2rem" }}>Loading…</div>;

  return (
    <div>
      <h2 style={{ fontFamily: "Playfair Display, serif", fontSize: 22, color: "var(--white)", marginBottom: "0.5rem" }}>My Bookings</h2>
      <p style={{ fontSize: 13, color: "var(--text3)", marginBottom: "1.5rem" }}>{(bookings || []).length} reservation(s)</p>

      {(bookings || []).length === 0 ? (
        <Card style={{ textAlign: "center", padding: "3rem" }}>
          <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.3 }}>📋</div>
          <div style={{ fontSize: 15, color: "var(--text3)", marginBottom: 6 }}>No bookings yet</div>
          <div style={{ fontSize: 13, color: "var(--text4)" }}>Search for a room and make your first reservation.</div>
        </Card>
      ) : (
        (bookings || []).map(b => {
          const nights = Math.max(1, Math.ceil((new Date(b.check_out) - new Date(b.check_in)) / 86400000));
          const mealCost = (b.meals || []).reduce((s, m) => s + m.price, 0);
          return (
            <div key={b.id} style={{
              background: "linear-gradient(135deg, var(--surface) 0%, var(--surface2) 100%)",
              border: `1px solid ${b.status === "Active" ? "rgba(96,165,250,0.3)" : "var(--border)"}`,
              borderRadius: 16, padding: "1.5rem", marginBottom: 14,
              boxShadow: b.status === "Active" ? "0 0 20px rgba(96,165,250,0.08)" : "none"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.25rem" }}>
                <div>
                  <div style={{ fontFamily: "Playfair Display, serif", fontSize: 18, color: "var(--purple-light)", marginBottom: 2 }}>{b.id}</div>
                  <div style={{ fontSize: 13, color: "var(--text3)" }}>Room {b.room_id} — {b.room_type}</div>
                </div>
                <Badge type={b.status === "Active" ? "active" : "available"}>{b.status}</Badge>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
                {[["Check-in", b.check_in], ["Check-out", b.check_out], ["Nights", nights], ["Total", `₹${fmt(b.total_price)}`]].map(([k, v]) => (
                  <div key={k} style={{ background: "var(--surface3)", borderRadius: 10, padding: "10px 12px" }}>
                    <div style={{ fontSize: 10, color: "var(--text4)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>{k}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: k === "Total" ? "var(--purple-light)" : "var(--text)" }}>{v}</div>
                  </div>
                ))}
              </div>
              {b.extra_charge > 0 && <div style={{ marginTop: 10, fontSize: 12, color: "var(--amber)" }}>Extra guest charge: ₹{fmt(b.extra_charge)}</div>}
              {b.special_requests && <div style={{ marginTop: 10, fontSize: 12, color: "var(--text3)", fontStyle: "italic" }}>Requests: {b.special_requests}</div>}
              {(b.meals || []).length > 0 && (
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--border)", fontSize: 12, color: "var(--text3)" }}>
                  Meals: {[...new Set((b.meals || []).map(m => m.meal_type))].join(", ")} — ₹{fmt(mealCost)}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
