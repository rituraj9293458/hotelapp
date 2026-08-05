import React, { useState } from "react";
import { api } from "../api";
import { Card, Btn, Alert, useAsync } from "../components/ui";

export default function HKTasks({ staffId }) {
  const { data: tasks, loading, reload } = useAsync(() => api.getTasks(), []);
  const [msg, setMsg] = useState({ text: "", type: "success" });
  const flash = (text, type = "success") => { setMsg({ text, type }); setTimeout(() => setMsg({ text: "", type: "success" }), 3000); };

  const markCleaned = async (roomId) => {
    try { await api.markCleaned(roomId, staffId); flash(`Room ${roomId} marked clean! +₹100 earned.`); reload(); }
    catch (e) { flash(e.message, "error"); }
  };

  const byFloor = {};
  (tasks || []).forEach(r => { if (!byFloor[r.floor]) byFloor[r.floor] = []; byFloor[r.floor].push(r); });

  return (
    <div>
      <h2 style={{ fontFamily: "Playfair Display, serif", fontSize: 22, color: "var(--white)", marginBottom: "0.5rem" }}>Cleaning Tasks</h2>
      <p style={{ fontSize: 13, color: "var(--text3)", marginBottom: "1.5rem" }}>{(tasks || []).length} room(s) need attention</p>
      {msg.text && <Alert type={msg.type}>{msg.text}</Alert>}

      {loading ? <div style={{ color: "var(--text3)" }}>Loading…</div>
        : (tasks || []).length === 0
          ? (
            <Card style={{ textAlign: "center", padding: "3rem" }}>
              <div style={{ fontSize: 40, marginBottom: 12, color: "var(--green)" }}>✓</div>
              <div style={{ fontSize: 16, color: "var(--green)", fontWeight: 600 }}>All rooms are clean!</div>
              <div style={{ fontSize: 13, color: "var(--text3)", marginTop: 6 }}>No tasks right now. Great work!</div>
            </Card>
          ) : (
            Object.entries(byFloor).map(([floor, rooms]) => (
              <div key={floor} style={{ marginBottom: "1.75rem" }}>
                <div style={{ fontSize: 11, color: "var(--purple-light)", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 600, marginBottom: "0.875rem", display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 20, height: 1, background: "var(--border2)" }} />
                  Floor {floor}
                  <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 12 }}>
                  {rooms.map(r => (
                    <div key={r.id} style={{ background: "linear-gradient(135deg, var(--surface) 0%, var(--surface2) 100%)", border: "1px solid rgba(251,191,36,0.25)", borderRadius: 14, padding: "1.25rem", boxShadow: "0 0 16px rgba(251,191,36,0.08)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                        <div>
                          <div style={{ fontFamily: "Playfair Display, serif", fontSize: 20, color: "var(--amber)", fontWeight: 600 }}>Room {r.id}</div>
                          <div style={{ fontSize: 12, color: "var(--text3)" }}>{r.type}</div>
                        </div>
                        <span style={{ background: "rgba(251,191,36,0.15)", color: "var(--amber)", padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 500, height: "fit-content" }}>Cleaning</span>
                      </div>
                      {r.guest_name && (
                        <div style={{ fontSize: 11, color: "var(--text4)", marginBottom: 12, padding: "6px 10px", background: "var(--surface3)", borderRadius: 8 }}>
                          Previous guest: <span style={{ color: "var(--text2)" }}>{r.guest_name}</span>
                        </div>
                      )}
                      <Btn v="success" onClick={() => markCleaned(r.id)} style={{ width: "100%", fontSize: 13, padding: "9px" }}>
                        ✓ Mark as Cleaned
                      </Btn>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )
      }
    </div>
  );
}
