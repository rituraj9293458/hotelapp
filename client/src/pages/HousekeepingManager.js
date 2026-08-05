import React from "react";
import { api } from "../api";
import { Card, Metric, Table, fmt, useAsync, PageHeader } from "../components/ui";

export default function HousekeepingManager() {
  const { data: staff, loading: sLoad } = useAsync(() => api.getStaff(), []);
  const { data: tasks, loading: tLoad } = useAsync(() => api.getTasks(), []);
  const totalToday = (staff || []).reduce((s, st) => s + st.rooms_today, 0);

  return (
    <div>
      <PageHeader title="Housekeeping" subtitle="Cleaning operations overview" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: "1.5rem" }}>
        <Metric label="Rooms to Clean" value={(tasks || []).length} color="var(--amber)" icon="✦" />
        <Metric label="Staff on Duty"  value={(staff || []).length} icon="👤" />
        <Metric label="Cleaned Today"  value={totalToday} color="var(--green)" icon="✓" />
      </div>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontFamily: "Playfair Display,serif", color: "var(--purple-light)", marginBottom: "1rem", fontWeight: 600 }}>Staff Performance</div>
        <Table
          loading={sLoad}
          cols={["ID", "Name", "Phone", "Cleaned Today", "Total Cleaned", "Earnings"]}
          rows={(staff || []).map(s => [
            <span style={{ fontFamily: "monospace", fontSize: 11, color: "var(--purple-light)" }}>{s.id}</span>,
            <strong>{s.name}</strong>, s.phone || "—",
            <span style={{ color: "var(--green)", fontWeight: 600 }}>{s.rooms_today}</span>,
            s.rooms_cleaned,
            <span style={{ color: "var(--purple-light)", fontWeight: 600 }}>₹{fmt(s.earnings)}</span>
          ])}
        />
        <div style={{ fontSize: 11, color: "var(--text4)", marginTop: 10 }}>Rate: ₹100 per room cleaned</div>
      </Card>

      <Card>
        <div style={{ fontSize: 13, fontFamily: "Playfair Display,serif", color: "var(--purple-light)", marginBottom: "1rem", fontWeight: 600 }}>Rooms Awaiting Cleaning</div>
        {tLoad ? <div style={{ color: "var(--text3)" }}>Loading…</div> :
          (tasks || []).length === 0
            ? <div style={{ textAlign: "center", padding: "1.5rem", color: "var(--green)", fontSize: 14 }}>✓ All rooms are clean!</div>
            : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {(tasks || []).map(r => (
                  <div key={r.id} style={{ background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.3)", borderRadius: 10, padding: "8px 14px" }}>
                    <span style={{ fontSize: 13, color: "var(--amber)", fontWeight: 600 }}>Room {r.id}</span>
                    <span style={{ fontSize: 11, color: "var(--text3)", marginLeft: 6 }}>F{r.floor} · {r.type}</span>
                    {r.guest_name && <span style={{ fontSize: 11, color: "var(--text4)", marginLeft: 6 }}>({r.guest_name})</span>}
                  </div>
                ))}
              </div>
            )
        }
      </Card>
    </div>
  );
}
