import React, { useState } from "react";
import { api } from "../api";
import { Card, Badge, Btn, Modal, FR, Alert, fmt, useAsync } from "../components/ui";

const TYPES = ["All", "Presidential Suite", "Suite", "Deluxe", "Couple", "Family", "Standard"];
const today = new Date().toISOString().split("T")[0];
const addDays = (d, n) => { const dt = new Date(d); dt.setDate(dt.getDate() + n); return dt.toISOString().split("T")[0]; };

export default function SearchRooms({ customerId }) {
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("Available");
  const { data: rooms, loading, reload } = useAsync(() =>
    api.getRooms(statusFilter !== "All" ? { status: statusFilter } : {}), [statusFilter]);

  const [bookRoom, setBookRoom] = useState(null);
  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(addDays(today, 2));
  const [guests, setGuests] = useState(1);
  const [specialReq, setSpecialReq] = useState("");
  const [bookingResult, setBookingResult] = useState(null);
  const [err, setErr] = useState("");

  const filtered = (rooms || []).filter(r => typeFilter === "All" || r.type === typeFilter);
  const nights = Math.max(1, Math.ceil((new Date(checkOut) - new Date(checkIn)) / 86400000));
  const calcExtra = (room) => room ? Math.max(0, guests - room.capacity) * 800 * nights : 0;
  const calcTotal = (room) => room ? room.price * nights + calcExtra(room) : 0;

  const handleBook = async () => {
    setErr("");
    try {
      const result = await api.createBooking({ customer_id: customerId, room_id: bookRoom.id, check_in: checkIn, check_out: checkOut, guests, special_requests: specialReq });
      setBookingResult(result);
      reload();
    } catch (e) { setErr(e.message); }
  };

  const closeModal = () => { setBookRoom(null); setBookingResult(null); setErr(""); setGuests(1); setSpecialReq(""); };
  const statusType = (s) => s === "Available" ? "available" : s === "Occupied" ? "occupied" : "cleaning";

  return (
    <div>
      <h2 style={{ fontFamily: "Playfair Display, serif", fontSize: 22, color: "var(--white)", marginBottom: "0.5rem" }}>Find Your Room</h2>
      <p style={{ fontSize: 13, color: "var(--text3)", marginBottom: "1.5rem" }}>Browse and book available rooms</p>

      <Card style={{ marginBottom: "1.5rem", padding: "1.1rem" }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 160 }}>
            <label style={{ fontSize: 11, color: "var(--text3)", display: "block", marginBottom: 5, fontWeight: 500 }}>Room Type</label>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
              {TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div style={{ flex: 1, minWidth: 160 }}>
            <label style={{ fontSize: 11, color: "var(--text3)", display: "block", marginBottom: 5, fontWeight: 500 }}>Status</label>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option>Available</option>
              <option>All</option>
              <option>Occupied</option>
            </select>
          </div>
        </div>
      </Card>

      {loading ? <div style={{ color: "var(--text3)", textAlign: "center", padding: "2rem" }}>Loading rooms…</div> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))", gap: 14 }}>
          {filtered.length === 0
            ? <div style={{ color: "var(--text4)", gridColumn: "1/-1", textAlign: "center", padding: "2rem" }}>No rooms match your filters.</div>
            : filtered.map(r => (
              <div key={r.id} style={{
                background: "linear-gradient(135deg, var(--surface) 0%, var(--surface2) 100%)",
                border: `1px solid ${r.status === "Available" ? "rgba(52,211,153,0.2)" : "var(--border)"}`,
                borderRadius: 16, padding: "1.25rem", transition: "all 0.2s"
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "var(--glow-sm)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div>
                    <div style={{ fontFamily: "Playfair Display, serif", fontSize: 20, color: "var(--purple-light)", fontWeight: 600 }}>Room {r.id}</div>
                    <div style={{ fontSize: 12, color: "var(--text3)" }}>{r.type} · Floor {r.floor}</div>
                  </div>
                  <Badge type={statusType(r.status)}>{r.status === "Cleaning Required" ? "Cleaning" : r.status}</Badge>
                </div>
                {r.description && <div style={{ fontSize: 12, color: "var(--text4)", marginBottom: 8, fontStyle: "italic" }}>{r.description}</div>}
                {r.amenities && <div style={{ fontSize: 11, color: "var(--text3)", marginBottom: 10, lineHeight: 1.5 }}>{r.amenities}</div>}
                <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 10, borderTop: "1px solid var(--border)", marginBottom: 12, fontSize: 13 }}>
                  <span style={{ color: "var(--purple-light)", fontWeight: 700 }}>₹{fmt(r.price)}<span style={{ fontSize: 11, fontWeight: 400, color: "var(--text3)" }}>/night</span></span>
                  <span style={{ color: "var(--text4)", fontSize: 12 }}>Max {r.capacity} guests</span>
                </div>
                {r.status === "Available" && (
                  <Btn v="bright" onClick={() => { setBookRoom(r); setErr(""); setBookingResult(null); }} style={{ width: "100%", fontSize: 12, padding: "8px" }}>
                    Book Now →
                  </Btn>
                )}
              </div>
            ))
          }
        </div>
      )}

      {bookRoom && (
        <Modal title={`Book Room ${bookRoom.id} — ${bookRoom.type}`} onClose={closeModal}>
          {bookingResult ? (
            <>
              <div style={{ textAlign: "center", padding: "1rem 0 1.5rem" }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
                <div style={{ fontFamily: "Playfair Display,serif", fontSize: 20, color: "var(--purple-light)", marginBottom: 8 }}>Booking Confirmed!</div>
                <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 4 }}>Booking ID: <strong style={{ color: "var(--white)" }}>{bookingResult.id}</strong></div>
                <div style={{ fontSize: 13, color: "var(--amber)" }}>You earned <strong>{bookingResult.points_earned}</strong> loyalty points</div>
              </div>
              <Btn onClick={closeModal} style={{ width: "100%", padding: "11px" }}>Done</Btn>
            </>
          ) : (
            <>
              {err && <Alert type="error">{err}</Alert>}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <FR label="Check-in Date" required><input type="date" value={checkIn} min={today} onChange={e => setCheckIn(e.target.value)} /></FR>
                <FR label="Check-out Date" required><input type="date" value={checkOut} min={addDays(checkIn, 1)} onChange={e => setCheckOut(e.target.value)} /></FR>
              </div>
              <FR label={`Guests (room capacity: ${bookRoom.capacity})`} required>
                <input type="number" value={guests} min={1} max={bookRoom.capacity + 4} onChange={e => setGuests(+e.target.value)} />
              </FR>
              {calcExtra(bookRoom) > 0 && <Alert type="warn">{guests - bookRoom.capacity} extra guest(s) — surcharge: ₹{fmt(calcExtra(bookRoom))}</Alert>}
              <FR label="Special Requests (optional)">
                <textarea value={specialReq} onChange={e => setSpecialReq(e.target.value)} placeholder="e.g. High floor, extra pillows, early check-in…" style={{ minHeight: 60 }} />
              </FR>
              <div style={{ background: "var(--surface2)", borderRadius: 12, padding: "1rem", marginBottom: "1.25rem" }}>
                {[
                  ["Stay", `${nights} night(s)`],
                  ["Room Rate", `₹${fmt(bookRoom.price)} × ${nights}`],
                  calcExtra(bookRoom) > 0 ? ["Extra Guest Fee", `₹${fmt(calcExtra(bookRoom))}`] : null,
                  ["Total", `₹${fmt(calcTotal(bookRoom))}`],
                  ["Points You'll Earn", `+${Math.floor(calcTotal(bookRoom) / 100)} pts`],
                ].filter(Boolean).map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 13, borderBottom: k === "Points You'll Earn" ? "none" : "1px solid var(--border)" }}>
                    <span style={{ color: "var(--text3)" }}>{k}</span>
                    <span style={{ fontWeight: k === "Total" ? 700 : 400, color: k === "Points You'll Earn" ? "var(--amber)" : k === "Total" ? "var(--purple-light)" : "var(--text)" }}>{v}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Btn onClick={handleBook} v="bright" style={{ flex: 1, padding: "11px" }}>Confirm Booking</Btn>
                <Btn v="ghost" onClick={closeModal} style={{ padding: "11px 18px" }}>Cancel</Btn>
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
