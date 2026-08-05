import React, { useState } from "react";
import { api } from "../api";
import { Card, Btn, Alert, fmt, useAsync } from "../components/ui";

const MEAL_PRICES = { Lunch: 400, Dinner: 600 };
const MEAL_DESC = { Lunch: "Two-course meal served 12pm–3pm", Dinner: "Three-course dinner served 7pm–10pm" };

export default function FoodService({ customerId }) {
  const { data: bookings, loading, reload } = useAsync(() => api.getMyBookings(customerId), [customerId]);
  const [sel, setSel] = useState("Lunch");
  const [days, setDays] = useState([]);
  const [msg, setMsg] = useState({ text: "", type: "success" });
  const flash = (text, type = "success") => { setMsg({ text, type }); setTimeout(() => setMsg({ text: "", type: "success" }), 3000); };

  const activeBooking = (bookings || []).find(b => b.status === "Active");

  const stayDays = () => {
    if (!activeBooking) return [];
    const result = [];
    const ci = new Date(activeBooking.check_in);
    const co = new Date(activeBooking.check_out);
    for (let d = new Date(ci); d < co; d.setDate(d.getDate() + 1))
      result.push(d.toISOString().split("T")[0]);
    return result;
  };

  const toggleDay = (d) => setDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]);

  const addMeals = async () => {
    if (!days.length) return;
    try {
      const res = await api.addMeals({ booking_id: activeBooking.id, meal_type: sel, dates: days });
      flash(`Added ${sel} for ${days.length} day(s) — ₹${fmt(res.total_meal_price)}`);
      setDays([]); reload();
    } catch (e) { flash(e.message, "error"); }
  };

  if (loading) return <div style={{ color: "var(--text3)", padding: "2rem" }}>Loading…</div>;

  if (!activeBooking) return (
    <div>
      <h2 style={{ fontFamily: "Playfair Display, serif", fontSize: 22, color: "var(--white)", marginBottom: "0.5rem" }}>Food Service</h2>
      <Card style={{ textAlign: "center", padding: "3rem" }}>
        <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.3 }}>🍽️</div>
        <div style={{ fontSize: 15, color: "var(--text3)" }}>No active booking found.</div>
        <div style={{ fontSize: 13, color: "var(--text4)", marginTop: 6 }}>Book a room first to add meal service.</div>
      </Card>
    </div>
  );

  const meals = activeBooking.meals || [];
  const mealTotal = meals.reduce((s, m) => s + m.price, 0);
  const allDays = stayDays();

  return (
    <div>
      <h2 style={{ fontFamily: "Playfair Display, serif", fontSize: 22, color: "var(--white)", marginBottom: "0.5rem" }}>Food Service</h2>
      <p style={{ fontSize: 13, color: "var(--text3)", marginBottom: "1.5rem" }}>Booking <strong style={{ color: "var(--purple-light)" }}>{activeBooking.id}</strong> — Room {activeBooking.room_id}</p>

      <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 20 }}>
        <div>
          {/* Breakfast banner */}
          <div style={{ background: "linear-gradient(135deg, rgba(52,211,153,0.12) 0%, rgba(52,211,153,0.05) 100%)", border: "1px solid rgba(52,211,153,0.25)", borderRadius: 14, padding: "1rem 1.25rem", marginBottom: "1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "var(--green)" }}>☀️ Breakfast Included</div>
              <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 2 }}>Served 7am–10am every day of your stay</div>
            </div>
            <span style={{ background: "rgba(52,211,153,0.15)", color: "var(--green)", padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 500 }}>Complimentary</span>
          </div>

          <Card>
            <div style={{ fontSize: 13, fontFamily: "Playfair Display,serif", color: "var(--purple-light)", marginBottom: "1.25rem", fontWeight: 600 }}>Add Meals</div>
            <div style={{ display: "flex", gap: 10, marginBottom: "1.25rem" }}>
              {["Lunch", "Dinner"].map(m => (
                <button key={m} onClick={() => { setSel(m); setDays([]); }} style={{
                  flex: 1, padding: "12px", borderRadius: 12, cursor: "pointer",
                  border: sel === m ? "1px solid var(--purple-bright)" : "1px solid var(--border)",
                  background: sel === m ? "linear-gradient(135deg, var(--surface3), var(--surface4))" : "var(--surface2)",
                  transition: "all 0.15s"
                }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: sel === m ? "var(--purple-light)" : "var(--text2)", marginBottom: 2 }}>{m}</div>
                  <div style={{ fontSize: 11, color: "var(--text4)", marginBottom: 4 }}>{MEAL_DESC[m]}</div>
                  <div style={{ fontSize: 13, color: sel === m ? "var(--amber)" : "var(--text3)", fontWeight: 600 }}>₹{MEAL_PRICES[m]}/day</div>
                </button>
              ))}
            </div>

            <div style={{ marginBottom: "1.25rem" }}>
              <label style={{ fontSize: 12, color: "var(--text2)", display: "block", marginBottom: 8, fontWeight: 500 }}>Select Days</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {allDays.map(d => (
                  <button key={d} onClick={() => toggleDay(d)} style={{
                    padding: "6px 12px", borderRadius: 20, cursor: "pointer", fontSize: 12,
                    border: days.includes(d) ? "1px solid var(--purple-bright)" : "1px solid var(--border)",
                    background: days.includes(d) ? "rgba(139,92,246,0.2)" : "transparent",
                    color: days.includes(d) ? "var(--purple-light)" : "var(--text3)",
                    transition: "all 0.12s"
                  }}>{d}</button>
                ))}
              </div>
            </div>

            {msg.text && <Alert type={msg.type}>{msg.text}</Alert>}

            <div style={{ display: "flex", gap: 8 }}>
              <Btn v="bright" onClick={addMeals} disabled={days.length === 0} style={{ flex: 1 }}>
                Add {sel} {days.length > 0 ? `(${days.length} days — ₹${fmt(days.length * MEAL_PRICES[sel])})` : ""}
              </Btn>
              {days.length > 0 && <Btn v="ghost" onClick={() => setDays([])} style={{ padding: "9px 14px", fontSize: 12 }}>Clear</Btn>}
            </div>
          </Card>
        </div>

        <Card>
          <div style={{ fontSize: 13, fontFamily: "Playfair Display,serif", color: "var(--purple-light)", marginBottom: "1.25rem", fontWeight: 600 }}>Your Meal Plan</div>
          <div style={{ borderBottom: "1px solid var(--border)", paddingBottom: 10, marginBottom: 10, display: "flex", justifyContent: "space-between", fontSize: 13 }}>
            <span style={{ color: "var(--text2)" }}>Breakfast</span>
            <span style={{ background: "rgba(52,211,153,0.15)", color: "var(--green)", padding: "2px 8px", borderRadius: 20, fontSize: 11 }}>All {allDays.length} days</span>
          </div>
          {meals.length === 0
            ? <p style={{ fontSize: 12, color: "var(--text4)", paddingBottom: "1rem" }}>No meals added yet.</p>
            : meals.map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                <span style={{ color: "var(--text2)" }}>{m.meal_type}</span>
                <span style={{ color: "var(--text3)", fontSize: 12 }}>{m.meal_date}</span>
                <span style={{ color: "var(--purple-light)", fontWeight: 600 }}>₹{fmt(m.price)}</span>
              </div>
            ))
          }
          <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 12, fontWeight: 700, fontSize: 14 }}>
            <span>Meal Total</span>
            <span style={{ color: "var(--purple-light)" }}>₹{fmt(mealTotal)}</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
