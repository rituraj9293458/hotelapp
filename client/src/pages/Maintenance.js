import React, { useState } from "react";
import { api } from "../api";
import { Card, Table, Badge, Btn, Modal, FR, Alert, useAsync, PageHeader } from "../components/ui";

export default function Maintenance() {
  const { data: issues, loading, reload } = useAsync(() => api.getMaintenance(), []);
  const { data: rooms } = useAsync(() => api.getRooms(), []);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ room_id: "", issue: "", priority: "Normal" });
  const [msg, setMsg] = useState({ text: "", type: "success" });
  const [filter, setFilter] = useState("All");

  const flash = (text, type = "success") => { setMsg({ text, type }); setTimeout(() => setMsg({ text: "", type: "success" }), 3000); };

  const handleAdd = async () => {
    if (!form.room_id || !form.issue) { flash("Room and issue description required.", "error"); return; }
    try { await api.createMaintenance(form); setShowAdd(false); reload(); flash("Maintenance request created!"); }
    catch (e) { flash(e.message, "error"); }
  };

  const handleResolve = async (id) => {
    try { await api.resolveMaintenance(id); reload(); flash("Marked as resolved!"); }
    catch (e) { flash(e.message, "error"); }
  };

  const filtered = (issues || []).filter(i => filter === "All" || i.status === filter);
  const open = (issues || []).filter(i => i.status === "Open").length;
  const resolved = (issues || []).filter(i => i.status === "Resolved").length;
  const urgent = (issues || []).filter(i => i.priority === "Urgent" && i.status === "Open").length;

  const priorityBadge = (p) => {
    if (p === "Urgent") return <Badge type="occupied">Urgent</Badge>;
    if (p === "High")   return <Badge type="amber">High</Badge>;
    return <Badge type="default">Normal</Badge>;
  };

  return (
    <div>
      <PageHeader title="Maintenance" subtitle="Track and resolve room issues" action={<Btn v="bright" onClick={() => { setForm({ room_id: "", issue: "", priority: "Normal" }); setShowAdd(true); }}>+ Report Issue</Btn>} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: "1.5rem" }}>
        {[["Open Issues", open, "var(--red)"], ["Urgent", urgent, "var(--amber)"], ["Resolved", resolved, "var(--green)"]].map(([l, v, c]) => (
          <div key={l} style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 12, padding: "1rem", textAlign: "center" }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: c, fontFamily: "Playfair Display,serif" }}>{v}</div>
            <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 4 }}>{l}</div>
          </div>
        ))}
      </div>

      {msg.text && <Alert type={msg.type}>{msg.text}</Alert>}

      <div style={{ display: "flex", gap: 6, marginBottom: "1.25rem" }}>
        {["All", "Open", "Resolved"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: "6px 14px", borderRadius: 20, border: "1px solid var(--border2)", background: filter === f ? "var(--purple)" : "transparent", color: filter === f ? "#fff" : "var(--text3)", fontSize: 12, cursor: "pointer" }}>{f}</button>
        ))}
      </div>

      <Card>
        <Table
          loading={loading}
          cols={["ID", "Room", "Type", "Issue", "Priority", "Status", "Reported", "Action"]}
          rows={filtered.map(i => [
            <span style={{ fontFamily: "monospace", fontSize: 11, color: "var(--purple-light)" }}>#{i.id}</span>,
            `Room ${i.room_id}`, i.room_type || "—",
            <span style={{ maxWidth: 200, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{i.issue}</span>,
            priorityBadge(i.priority),
            <Badge type={i.status === "Open" ? "occupied" : "available"}>{i.status}</Badge>,
            i.reported_at?.split("T")[0] || "—",
            i.status === "Open"
              ? <Btn v="success" onClick={() => handleResolve(i.id)} style={{ padding: "4px 10px", fontSize: 11 }}>Resolve</Btn>
              : <span style={{ fontSize: 11, color: "var(--text4)" }}>{i.resolved_at?.split("T")[0] || "—"}</span>
          ])}
        />
      </Card>

      {showAdd && (
        <Modal title="Report Maintenance Issue" onClose={() => setShowAdd(false)}>
          <FR label="Room" required>
            <select value={form.room_id} onChange={e => setForm(p => ({ ...p, room_id: e.target.value }))}>
              <option value="">Select a room</option>
              {(rooms || []).map(r => <option key={r.id} value={r.id}>Room {r.id} — {r.type} (Floor {r.floor})</option>)}
            </select>
          </FR>
          <FR label="Issue Description" required>
            <textarea value={form.issue} onChange={e => setForm(p => ({ ...p, issue: e.target.value }))} placeholder="Describe the maintenance issue in detail…" />
          </FR>
          <FR label="Priority">
            <select value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}>
              <option>Normal</option>
              <option>High</option>
              <option>Urgent</option>
            </select>
          </FR>
          <Btn onClick={handleAdd} style={{ width: "100%", padding: "11px" }}>Submit Request</Btn>
        </Modal>
      )}
    </div>
  );
}
