import React, { useState } from "react";
import { api } from "../api";
import { Badge, Btn, Modal, FR, Alert, fmt, useAsync, PageHeader } from "../components/ui";

const STATUSES = ["All", "Available", "Occupied", "Cleaning Required"];

export default function Rooms() {
  const [filter, setFilter] = useState("All");
  const { data: rooms, loading, reload } = useAsync(() => api.getRooms(filter !== "All" ? { status: filter } : {}), [filter]);
  const [viewRoom, setViewRoom] = useState(null);
  const [statusRoom, setStatusRoom] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [msg, setMsg] = useState({ text: "", type: "success" });
  const flash = (text, type = "success") => { setMsg({ text, type }); setTimeout(() => setMsg({ text: "", type: "success" }), 3000); };

  const handleStatusChange = async () => {
    try {
      await api.updateRoomStatus(statusRoom.id, newStatus);
      setStatusRoom(null); reload(); flash(`Room ${statusRoom.id} status updated!`);
    } catch (e) { flash(e.message, "error"); }
  };

  const statusType = (s) => s === "Available" ? "available" : s === "Occupied" ? "occupied" : "cleaning";

  return (
    <div>
      <PageHeader title="Room Inventory" subtitle={`${(rooms || []).length} rooms shown`} />
      {msg.text && <Alert type={msg.type}>{msg.text}</Alert>}

      <div style={{ display: "flex", gap: 6, marginBottom: "1.5rem", flexWrap: "wrap" }}>
        {STATUSES.map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: "7px 14px", borderRadius: 20, border: "1px solid var(--border2)", fontSize: 12, cursor: "pointer",
            background: filter === s ? "linear-gradient(135deg, var(--purple), var(--purple-dark))" : "transparent",
            color: filter === s ? "#fff" : "var(--text3)", transition: "all 0.15s",
            boxShadow: filter === s ? "0 2px 10px rgba(124,58,237,0.4)" : "none"
          }}>{s}</button>
        ))}
      </div>

      {loading ? <div style={{ color: "var(--text3)", textAlign: "center", padding: "3rem" }}>Loading…</div> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 14 }}>
          {(rooms || []).map(r => (
            <div key={r.id} style={{
              background: "linear-gradient(135deg, var(--surface) 0%, var(--surface2) 100%)",
              border: "1px solid var(--border)", borderRadius: 16, padding: "1.25rem",
              transition: "all 0.2s", cursor: "pointer",
              boxShadow: r.status === "Available" ? "none" : "none"
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--border2)"; e.currentTarget.style.boxShadow = "var(--glow-sm)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.boxShadow = "none"; }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div>
                  <div style={{ fontFamily: "Playfair Display, serif", fontSize: 22, color: "var(--purple-light)", fontWeight: 600 }}>{r.id}</div>
                  <div style={{ fontSize: 11, color: "var(--text4)" }}>Floor {r.floor}</div>
                </div>
                <Badge type={statusType(r.status)}>{r.status === "Cleaning Required" ? "Cleaning" : r.status}</Badge>
              </div>
              <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text)", marginBottom: 4 }}>{r.type}</div>
              {r.description && <div style={{ fontSize: 11, color: "var(--text4)", marginBottom: 10, lineHeight: 1.4 }}>{r.description}</div>}
              {r.amenities && <div style={{ fontSize: 11, color: "var(--text3)", marginBottom: 12, lineHeight: 1.5 }}>{r.amenities}</div>}
              <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 10, borderTop: "1px solid var(--border)", fontSize: 12 }}>
                <span style={{ color: "var(--purple-light)", fontWeight: 600 }}>₹{fmt(r.price)}/night</span>
                <span style={{ color: "var(--text4)" }}>Max {r.capacity}</span>
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
                <Btn v="outline" onClick={() => setViewRoom(r)} style={{ flex: 1, padding: "5px 8px", fontSize: 11 }}>Details</Btn>
                <Btn v="ghost" onClick={() => { setStatusRoom(r); setNewStatus(r.status); }} style={{ flex: 1, padding: "5px 8px", fontSize: 11 }}>Status</Btn>
              </div>
            </div>
          ))}
        </div>
      )}

      {viewRoom && (
        <Modal title={`Room ${viewRoom.id} — ${viewRoom.type}`} onClose={() => setViewRoom(null)}>
          <div style={{ background: "var(--surface2)", borderRadius: 12, padding: "1rem", marginBottom: "1.25rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: "Playfair Display, serif", fontSize: 28, color: "var(--purple-light)" }}>{viewRoom.id}</div>
              <Badge type={statusType(viewRoom.status)}>{viewRoom.status}</Badge>
            </div>
          </div>
          {[
            ["Type", viewRoom.type], ["Floor", viewRoom.floor],
            ["Price", `₹${fmt(viewRoom.price)} / night`], ["Max Capacity", `${viewRoom.capacity} guests`],
            ["Description", viewRoom.description || "—"],
            ["Amenities", viewRoom.amenities || "—"],
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
              <span style={{ color: "var(--text3)" }}>{k}</span>
              <span style={{ color: "var(--text)", maxWidth: 280, textAlign: "right" }}>{v}</span>
            </div>
          ))}
        </Modal>
      )}

      {statusRoom && (
        <Modal title={`Update Room ${statusRoom.id} Status`} onClose={() => setStatusRoom(null)}>
          <FR label="New Status">
            <select value={newStatus} onChange={e => setNewStatus(e.target.value)}>
              <option>Available</option>
              <option>Occupied</option>
              <option>Cleaning Required</option>
            </select>
          </FR>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn onClick={handleStatusChange} style={{ flex: 1 }}>Update</Btn>
            <Btn v="ghost" onClick={() => setStatusRoom(null)} style={{ flex: 1 }}>Cancel</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
