import React, { useState, useEffect } from "react";
import { showToast } from "../components/Toast";

const SPA_SERVICES = [
  { id: "s1", name: "Deep Tissue Massage", duration: "60 min", price: 3000, icon: "💆" },
  { id: "s2", name: "Aromatherapy", duration: "45 min", price: 2500, icon: "🌿" },
  { id: "s3", name: "Hot Stone Therapy", duration: "90 min", price: 4500, icon: "🪨" },
  { id: "s4", name: "Facial & Skincare", duration: "60 min", price: 2000, icon: "✨" },
];

export default function Spa({ customerId }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [form, setForm] = useState({ date: "", time: "" });

  const loadBookings = async () => {
    try {
      const res = await fetch(`/api/spa/${customerId}`);
      const data = await res.json();
      setBookings(data);
    } catch {
      showToast("Failed to load spa bookings", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadBookings(); }, []);

  const handleBook = async () => {
    if (!form.date || !form.time) { showToast("Please select date and time", "error"); return; }
    try {
      const res = await fetch("/api/spa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: customerId,
          service: selectedService.name,
          booking_date: form.date,
          time_slot: form.time,
          price: selectedService.price
        })
      });
      if (res.ok) {
        showToast("Spa session booked successfully!", "success");
        setShowModal(false);
        setForm({ date: "", time: "" });
        loadBookings();
      } else {
        showToast("Failed to book spa", "error");
      }
    } catch {
      showToast("Server error", "error");
    }
  };

  const cancelBooking = async (id) => {
    if(!window.confirm("Cancel this booking?")) return;
    try {
      const res = await fetch(`/api/spa/${id}/cancel`, { method: "PATCH" });
      if(res.ok) {
        showToast("Booking cancelled", "success");
        loadBookings();
      }
    } catch {
      showToast("Error cancelling booking", "error");
    }
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 30 }}>
        <div>
          <div style={{ fontSize: 28, fontFamily: "Playfair Display, serif", color: "var(--gold-light)", marginBottom: 8 }}>Spa & Wellness</div>
          <div style={{ fontSize: 14, color: "var(--text3)" }}>Rejuvenate your mind and body</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20, marginBottom: 40 }}>
        {SPA_SERVICES.map(s => (
          <div key={s.id} className="glass" style={{ padding: 24, borderRadius: 16, display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>{s.icon}</div>
            <div style={{ fontSize: 18, fontWeight: 600, color: "var(--white)", marginBottom: 8 }}>{s.name}</div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20, color: "var(--text3)", fontSize: 13 }}>
              <span>⏱ {s.duration}</span>
              <span style={{ color: "var(--gold)" }}>₹{s.price}</span>
            </div>
            <button onClick={() => { setSelectedService(s); setShowModal(true); }} style={{ marginTop: "auto", padding: "10px", borderRadius: 8, border: "none", background: "rgba(212,175,55,0.15)", color: "var(--gold-light)", fontWeight: 500 }} onMouseEnter={e => e.currentTarget.style.background = "rgba(212,175,55,0.25)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(212,175,55,0.15)"}>
              Book Session
            </button>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 20, fontFamily: "Playfair Display, serif", color: "var(--white)", marginBottom: 20 }}>Your Bookings</div>
      {loading ? <div style={{ color: "var(--text3)" }}>Loading...</div> : bookings.length === 0 ? (
        <div className="glass" style={{ padding: 30, borderRadius: 16, textAlign: "center", color: "var(--text3)" }}>No active spa bookings.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {bookings.map(b => (
            <div key={b.id} className="glass" style={{ padding: 20, borderRadius: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 500, color: "var(--white)", marginBottom: 6 }}>{b.service}</div>
                <div style={{ fontSize: 13, color: "var(--text3)", display: "flex", gap: 16 }}>
                  <span>📅 {b.booking_date}</span>
                  <span>⏰ {b.time_slot}</span>
                  <span style={{ color: b.status === 'Cancelled' ? 'var(--red)' : 'var(--green)' }}>● {b.status}</span>
                </div>
              </div>
              {b.status === "Confirmed" && (
                <button onClick={() => cancelBooking(b.id)} style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid var(--red)", background: "transparent", color: "var(--red)", fontSize: 13 }}>Cancel</button>
              )}
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(5px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          <div className="glass animate-slide-up" style={{ width: 400, padding: 30, borderRadius: 20, border: "1px solid var(--border2)" }}>
            <div style={{ fontSize: 22, fontFamily: "Playfair Display, serif", color: "var(--gold-light)", marginBottom: 20 }}>Book {selectedService?.name}</div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 13, color: "var(--text2)", marginBottom: 8 }}>Date</label>
              <input type="date" value={form.date} onChange={e => setForm(p => ({...p, date: e.target.value}))} />
            </div>
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: "block", fontSize: 13, color: "var(--text2)", marginBottom: 8 }}>Time</label>
              <input type="time" value={form.time} onChange={e => setForm(p => ({...p, time: e.target.value}))} />
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={() => setShowModal(false)} style={{ flex: 1, padding: 12, borderRadius: 10, border: "1px solid var(--border)", background: "transparent", color: "var(--text2)" }}>Cancel</button>
              <button onClick={handleBook} style={{ flex: 1, padding: 12, borderRadius: 10, border: "none", background: "linear-gradient(135deg, var(--gold-dark), var(--gold))", color: "#fff", fontWeight: 600 }}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
