import React, { useState } from "react";
import { api } from "../api";
import { Card, Table, Badge, Btn, Modal, Alert, fmt, useAsync, PageHeader } from "../components/ui";

export default function Bookings() {
  const { data: bookings, loading, reload } = useAsync(() => api.getBookings(), []);
  const [checkoutTarget, setCheckoutTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [filter, setFilter] = useState("All");
  const [msg, setMsg] = useState({ text: "", type: "success" });
  const flash = (text, type = "success") => { setMsg({ text, type }); setTimeout(() => setMsg({ text: "", type: "success" }), 3000); };

  const doCheckout = async () => {
    try {
      await api.checkoutBooking(checkoutTarget.id);
      setCheckoutTarget(null); reload(); flash("Checked out. Room flagged for housekeeping.");
    } catch (e) { flash(e.message, "error"); }
  };

  const filtered = (bookings || []).filter(b => filter === "All" || b.status === filter);
  const counts = { Active: 0, CheckedOut: 0, NeedsCleaning: 0 };
  (bookings || []).forEach(b => { if (counts[b.status] !== undefined) counts[b.status]++; });

  return (
    <div>
      <PageHeader title="All Bookings" subtitle="Manage hotel reservations" />
      {msg.text && <Alert type={msg.type}>{msg.text}</Alert>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: "1.5rem" }}>
        {[["Active", counts.Active, "var(--blue)"], ["Checked Out", counts.CheckedOut, "var(--green)"], ["Needs Cleaning", counts.NeedsCleaning, "var(--amber)"]].map(([l, v, c]) => (
          <div key={l} style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 12, padding: "1rem", textAlign: "center" }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: c, fontFamily: "Playfair Display,serif" }}>{v}</div>
            <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 4 }}>{l}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: "1.25rem" }}>
        {["All", "Active", "NeedsCleaning", "CheckedOut"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: "6px 14px", borderRadius: 20, border: "1px solid var(--border2)", background: filter === f ? "var(--purple)" : "transparent", color: filter === f ? "#fff" : "var(--text3)", fontSize: 12, cursor: "pointer" }}>{f}</button>
        ))}
      </div>

      <Card>
        <Table
          loading={loading}
          cols={["ID", "Guest", "Room", "Type", "Check-In", "Check-Out", "Guests", "Total", "Status", "Actions"]}
          rows={filtered.map(b => [
            <span style={{ fontFamily: "monospace", fontSize: 11, color: "var(--purple-light)" }}>{b.id}</span>,
            b.customer_name, `#${b.room_id}`, b.room_type,
            b.check_in, b.check_out, b.guests,
            <strong style={{ color: "var(--purple-light)" }}>₹{fmt(b.total_price)}</strong>,
            <Badge type={b.status === "Active" ? "active" : b.status === "CheckedOut" ? "available" : "cleaning"}>{b.status}</Badge>,
            <div style={{ display: "flex", gap: 5 }}>
              <Btn v="outline" onClick={() => setViewTarget(b)} style={{ padding: "4px 9px", fontSize: 11 }}>View</Btn>
              {b.status === "Active" && <Btn v="danger" onClick={() => setCheckoutTarget(b)} style={{ padding: "4px 9px", fontSize: 11 }}>Check Out</Btn>}
            </div>
          ])}
        />
      </Card>

      {checkoutTarget && (
        <Modal title="Confirm Check-Out" onClose={() => setCheckoutTarget(null)}>
          <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: "1.5rem" }}>
            Check out booking <strong style={{ color: "var(--purple-light)" }}>{checkoutTarget.id}</strong> — Room <strong style={{ color: "var(--purple-light)" }}>{checkoutTarget.room_id}</strong>?
            <br /><br />The room will be flagged for housekeeping cleaning.
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn v="danger" onClick={doCheckout} style={{ flex: 1 }}>Confirm Check-Out</Btn>
            <Btn v="ghost" onClick={() => setCheckoutTarget(null)} style={{ flex: 1 }}>Cancel</Btn>
          </div>
        </Modal>
      )}

      {viewTarget && (
        <Modal title={`Booking ${viewTarget.id}`} onClose={() => setViewTarget(null)}>
          <div style={{ background: "var(--surface2)", borderRadius: 12, padding: "1rem", marginBottom: "1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontFamily: "Playfair Display,serif", fontSize: 18, color: "var(--purple-light)" }}>{viewTarget.customer_name}</div>
              <div style={{ fontSize: 12, color: "var(--text3)" }}>Room {viewTarget.room_id} — {viewTarget.room_type}</div>
            </div>
            <Badge type={viewTarget.status === "Active" ? "active" : "available"}>{viewTarget.status}</Badge>
          </div>
          {[
            ["Check-in", viewTarget.check_in], ["Check-out", viewTarget.check_out],
            ["Guests", viewTarget.guests], ["Total Price", `₹${fmt(viewTarget.total_price)}`],
            ["Extra Charges", `₹${fmt(viewTarget.extra_charge)}`],
            ["Special Requests", viewTarget.special_requests || "None"],
            ["Booked On", viewTarget.created_at?.split("T")[0] || "—"],
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
              <span style={{ color: "var(--text3)" }}>{k}</span>
              <span style={{ color: "var(--text)" }}>{v}</span>
            </div>
          ))}
          {(viewTarget.meals || []).length > 0 && (
            <div style={{ marginTop: "1rem" }}>
              <div style={{ fontSize: 12, color: "var(--text3)", marginBottom: 8 }}>MEALS</div>
              {viewTarget.meals.map((m, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "6px 0", borderBottom: "1px solid var(--border)" }}>
                  <span>{m.meal_type} — {m.meal_date}</span>
                  <span style={{ color: "var(--purple-light)" }}>₹{fmt(m.price)}</span>
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
