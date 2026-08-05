import React from "react";
import { api } from "../api";
import { Card, Metric, Table, fmt, useAsync } from "../components/ui";

export default function HKStats({ staffId }) {
  const { data: staff, loading } = useAsync(() => api.getStaff(), [staffId]);
  const me = (staff || []).find(s => s.id === staffId);

  return (
    <div>
      <h2 style={{ fontFamily: "Playfair Display, serif", fontSize: 22, color: "var(--white)", marginBottom: "0.5rem" }}>My Performance</h2>
      <p style={{ fontSize: 13, color: "var(--text3)", marginBottom: "1.5rem" }}>Your cleaning stats and earnings</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: "1.75rem" }}>
        <Metric label="Cleaned Today"  value={me?.rooms_today || 0} color="var(--green)" icon="✓" />
        <Metric label="Total Cleaned"  value={me?.rooms_cleaned || 0} icon="⬡" />
        <Metric label="Total Earnings" value={`₹${fmt(me?.earnings || 0)}`} color="var(--purple-light)" icon="₹" />
      </div>
      <Card>
        <div style={{ fontSize: 13, fontFamily: "Playfair Display,serif", color: "var(--purple-light)", marginBottom: "1rem", fontWeight: 600 }}>All Staff Leaderboard</div>
        <Table
          loading={loading}
          cols={["Rank", "Staff ID", "Name", "Cleaned Today", "Total Cleaned", "Earnings"]}
          rows={(staff || [])
            .sort((a, b) => b.rooms_cleaned - a.rooms_cleaned)
            .map((s, i) => [
              <span style={{ color: i === 0 ? "var(--amber)" : "var(--text3)", fontWeight: 600 }}>{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}</span>,
              <span style={{ fontFamily: "monospace", fontSize: 11, color: "var(--purple-light)" }}>{s.id}</span>,
              <span style={{ fontWeight: s.id === staffId ? 700 : 400, color: s.id === staffId ? "var(--white)" : "var(--text)" }}>
                {s.name} {s.id === staffId && <span style={{ fontSize: 10, color: "var(--purple-light)", marginLeft: 4 }}>← you</span>}
              </span>,
              <span style={{ color: "var(--green)", fontWeight: 600 }}>{s.rooms_today}</span>,
              s.rooms_cleaned,
              <span style={{ color: "var(--purple-light)", fontWeight: 600 }}>₹{fmt(s.earnings)}</span>
            ])}
        />
        <div style={{ fontSize: 11, color: "var(--text4)", marginTop: 10 }}>Rate: ₹100 per room cleaned</div>
      </Card>
    </div>
  );
}
