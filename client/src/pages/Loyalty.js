import React, { useState } from "react";
import { api } from "../api";
import { Card, Btn, Alert, fmt, useAsync } from "../components/ui";

const REWARDS = [
  { name: "Welcome Drink",          points: 50,  icon: "🥂", color: "var(--blue)" },
  { name: "Free Dessert",           points: 100, icon: "🍮", color: "var(--pink)" },
  { name: "Complimentary Breakfast",points: 200, icon: "☕", color: "var(--amber)" },
  { name: "10% Discount Next Stay", points: 300, icon: "◈", color: "var(--purple-light)" },
  { name: "Spa Voucher",            points: 500, icon: "✦", color: "var(--green)" },
  { name: "Room Upgrade",           points: 700, icon: "⬡", color: "var(--pink)" },
];

export default function Loyalty({ customerId }) {
  const { data: customer, loading, reload } = useAsync(() => api.getCustomer(customerId), [customerId]);
  const [msg, setMsg] = useState({ text: "", type: "success" });
  const flash = (text, type = "success") => { setMsg({ text, type }); setTimeout(() => setMsg({ text: "", type: "success" }), 3500); };

  const redeem = async (reward) => {
    if (!customer || customer.points < reward.points) { flash("Not enough points!", "error"); return; }
    try {
      await api.updatePoints(customerId, -reward.points);
      flash(`🎉 Redeemed: ${reward.name}! Please collect at the front desk.`);
      reload();
    } catch (e) { flash(e.message, "error"); }
  };

  if (loading) return <div style={{ color: "var(--text3)", padding: "2rem" }}>Loading…</div>;

  const pts = customer?.points || 0;
  const nextReward = REWARDS.find(r => r.points > pts);
  const ptsToNext = nextReward ? nextReward.points - pts : 0;

  return (
    <div>
      <h2 style={{ fontFamily: "Playfair Display, serif", fontSize: 22, color: "var(--white)", marginBottom: "0.5rem" }}>Loyalty Rewards</h2>
      <p style={{ fontSize: 13, color: "var(--text3)", marginBottom: "1.5rem" }}>Earn points with every stay and redeem for rewards</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: "1.75rem" }}>
        <div style={{ background: "linear-gradient(135deg, var(--purple-dark) 0%, var(--velvet) 100%)", border: "1px solid var(--border2)", borderRadius: 18, padding: "1.75rem", boxShadow: "var(--glow)" }}>
          <div style={{ fontSize: 11, color: "var(--text3)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>Your Points Balance</div>
          <div style={{ fontFamily: "Playfair Display, serif", fontSize: 52, fontWeight: 700, color: "var(--amber)", lineHeight: 1, marginBottom: 6 }}>{pts}</div>
          <div style={{ fontSize: 12, color: "var(--text3)" }}>1 point per ₹100 spent</div>
          {nextReward && (
            <div style={{ marginTop: "1.25rem", padding: "10px 14px", background: "rgba(255,255,255,0.05)", borderRadius: 10 }}>
              <div style={{ fontSize: 11, color: "var(--text3)", marginBottom: 6 }}>Next reward: <strong style={{ color: "var(--white)" }}>{nextReward.name}</strong></div>
              <div style={{ height: 5, background: "rgba(255,255,255,0.1)", borderRadius: 5, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${(pts / nextReward.points) * 100}%`, background: "linear-gradient(90deg, var(--purple-bright), var(--amber))", borderRadius: 5 }} />
              </div>
              <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 4 }}>{ptsToNext} more pts needed</div>
            </div>
          )}
        </div>

        <Card>
          <div style={{ fontSize: 11, color: "var(--text3)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "1rem" }}>Your Journey</div>
          {[
            ["Total Stays",     customer?.total_bookings || 0],
            ["Total Spent",     `₹${fmt(customer?.total_spent || 0)}`],
            ["Points Earned",   pts],
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border)", fontSize: 14 }}>
              <span style={{ color: "var(--text3)" }}>{k}</span>
              <span style={{ fontWeight: 600, color: "var(--purple-light)" }}>{v}</span>
            </div>
          ))}
          <div style={{ marginTop: "1rem", padding: "10px 14px", background: "rgba(139,92,246,0.1)", borderRadius: 10, fontSize: 12, color: "var(--text2)", textAlign: "center" }}>
            {pts >= 500 ? "🌟 VIP Member — Thank you for your loyalty!" : pts >= 200 ? "⭐ Regular Guest — Keep earning!" : "✦ Welcome! Start earning points today."}
          </div>
        </Card>
      </div>

      {msg.text && <Alert type={msg.type}>{msg.text}</Alert>}

      <h3 style={{ fontFamily: "Playfair Display, serif", fontSize: 16, color: "var(--text)", marginBottom: "1rem" }}>Available Rewards</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(190px,1fr))", gap: 12 }}>
        {REWARDS.map(r => {
          const canRedeem = pts >= r.points;
          return (
            <div key={r.name} style={{
              background: "linear-gradient(135deg, var(--surface) 0%, var(--surface2) 100%)",
              border: `1px solid ${canRedeem ? "var(--border2)" : "var(--border)"}`,
              borderRadius: 14, padding: "1.25rem", opacity: canRedeem ? 1 : 0.45,
              transition: "all 0.2s"
            }}>
              <div style={{ fontSize: 28, marginBottom: 10 }}>{r.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 4 }}>{r.name}</div>
              <div style={{ fontSize: 12, color: r.color, fontWeight: 600, marginBottom: 14 }}>{r.points} points</div>
              <Btn v="outline" onClick={() => redeem(r)} disabled={!canRedeem} style={{ width: "100%", fontSize: 12, padding: "7px" }}>
                {canRedeem ? "Redeem" : `Need ${r.points - pts} more`}
              </Btn>
            </div>
          );
        })}
      </div>
    </div>
  );
}
