import React, { useState } from "react";
import { api } from "../api";
import { Card, Table, Badge, Btn, Modal, FR, Alert, fmt, useAsync, PageHeader } from "../components/ui";

export default function Customers() {
  const { data: customers, loading, reload } = useAsync(() => api.getCustomers(), []);
  const [showAdd, setShowAdd] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", id_proof: "" });
  const [msg, setMsg] = useState({ text: "", type: "success" });
  const [search, setSearch] = useState("");

  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const flash = (text, type = "success") => { setMsg({ text, type }); setTimeout(() => setMsg({ text: "", type: "success" }), 3000); };

  const openAdd = () => { setForm({ name: "", phone: "", email: "", address: "", id_proof: "" }); setShowAdd(true); };
  const openEdit = (c) => { setForm({ name: c.name, phone: c.phone, email: c.email, address: c.address || "", id_proof: c.id_proof || "" }); setEditTarget(c); };

  const handleAdd = async () => {
    if (!form.name || !form.phone || !form.email) { flash("Name, phone and email are required.", "error"); return; }
    try { await api.createCustomer(form); setShowAdd(false); reload(); flash("Customer added successfully!"); }
    catch (e) { flash(e.message, "error"); }
  };

  const handleEdit = async () => {
    if (!form.name || !form.phone || !form.email) { flash("Name, phone and email are required.", "error"); return; }
    try { await api.updateCustomer(editTarget.id, form); setEditTarget(null); reload(); flash("Customer updated!"); }
    catch (e) { flash(e.message, "error"); }
  };

  const handleDelete = async () => {
    try { await api.deleteCustomer(deleteTarget.id); setDeleteTarget(null); reload(); flash("Customer removed."); }
    catch (e) { flash(e.message, "error"); setDeleteTarget(null); }
  };

  const filtered = (customers || []).filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search) || c.email.toLowerCase().includes(search.toLowerCase())
  );

  const FormFields = ({ onSubmit, submitLabel }) => (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <FR label="Full Name" required><input value={form.name} onChange={e => setF("name", e.target.value)} placeholder="Guest full name" /></FR>
        <FR label="Phone Number" required><input value={form.phone} onChange={e => setF("phone", e.target.value)} placeholder="10-digit number" /></FR>
      </div>
      <FR label="Email Address" required><input value={form.email} onChange={e => setF("email", e.target.value)} placeholder="email@example.com" /></FR>
      <FR label="Address"><input value={form.address} onChange={e => setF("address", e.target.value)} placeholder="Home address (optional)" /></FR>
      <FR label="ID Proof (Passport / Aadhaar / DL)"><input value={form.id_proof} onChange={e => setF("id_proof", e.target.value)} placeholder="Document number (optional)" /></FR>
      <Btn onClick={onSubmit} style={{ width: "100%", padding: "11px" }}>{submitLabel}</Btn>
    </>
  );

  return (
    <div>
      <PageHeader
        title="Customer Directory"
        subtitle="Manage all hotel guests"
        action={<Btn onClick={openAdd} v="bright">+ Add Customer</Btn>}
      />

      {msg.text && <Alert type={msg.type}>{msg.text}</Alert>}

      <Card style={{ marginBottom: "1.25rem", padding: "1rem" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ flex: 1, position: "relative" }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, phone or email…" style={{ paddingLeft: 36 }} />
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text4)", fontSize: 14 }}>⌕</span>
          </div>
          <div style={{ fontSize: 13, color: "var(--text3)", whiteSpace: "nowrap" }}>
            {filtered.length} guest{filtered.length !== 1 ? "s" : ""}
          </div>
        </div>
      </Card>

      <Card>
        <Table
          loading={loading}
          cols={["ID", "Name", "Phone", "Email", "Bookings", "Total Spent", "Points", "Status", "Actions"]}
          rows={filtered.map(c => [
            <span style={{ fontFamily: "monospace", fontSize: 11, color: "var(--purple-light)" }}>{c.id}</span>,
            <strong style={{ color: "var(--white)" }}>{c.name}</strong>,
            c.phone, c.email,
            c.total_bookings,
            <span style={{ color: "var(--purple-light)", fontWeight: 600 }}>₹{fmt(c.total_spent)}</span>,
            <span style={{ color: "var(--amber)" }}>★ {c.points}</span>,
            <Badge type={c.total_bookings > 2 ? "pink" : c.total_bookings > 0 ? "active" : "default"}>
              {c.total_bookings > 2 ? "VIP" : c.total_bookings > 0 ? "Returning" : "New"}
            </Badge>,
            <div style={{ display: "flex", gap: 6 }}>
              <Btn v="outline" onClick={() => setViewTarget(c)} style={{ padding: "4px 10px", fontSize: 11 }}>View</Btn>
              <Btn v="ghost"   onClick={() => openEdit(c)}      style={{ padding: "4px 10px", fontSize: 11 }}>Edit</Btn>
              <Btn v="danger"  onClick={() => setDeleteTarget(c)} style={{ padding: "4px 10px", fontSize: 11 }}>Delete</Btn>
            </div>
          ])}
        />
      </Card>

      {/* Add Modal */}
      {showAdd && (
        <Modal title="Add New Customer" onClose={() => setShowAdd(false)}>
          <FormFields onSubmit={handleAdd} submitLabel="Add Customer" />
        </Modal>
      )}

      {/* Edit Modal */}
      {editTarget && (
        <Modal title={`Edit — ${editTarget.name}`} onClose={() => setEditTarget(null)}>
          <FormFields onSubmit={handleEdit} submitLabel="Save Changes" />
        </Modal>
      )}

      {/* View Modal */}
      {viewTarget && (
        <Modal title="Guest Profile" onClose={() => setViewTarget(null)}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: "1.5rem", padding: "1rem", background: "var(--surface2)", borderRadius: 12 }}>
            <div style={{ width: 52, height: 52, borderRadius: "50%", background: "linear-gradient(135deg, var(--purple), var(--purple-dark))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
              {viewTarget.name.split(" ").map(n => n[0]).join("")}
            </div>
            <div>
              <div style={{ fontSize: 18, fontFamily: "Playfair Display,serif", color: "var(--white)" }}>{viewTarget.name}</div>
              <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 2 }}>{viewTarget.id} · Member since {viewTarget.created_at?.split("T")[0] || "—"}</div>
            </div>
          </div>
          {[
            ["Phone", viewTarget.phone],
            ["Email", viewTarget.email],
            ["Address", viewTarget.address || "—"],
            ["ID Proof", viewTarget.id_proof || "—"],
            ["Loyalty Points", `★ ${viewTarget.points}`],
            ["Total Bookings", viewTarget.total_bookings],
            ["Total Spent", `₹${fmt(viewTarget.total_spent)}`],
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
              <span style={{ color: "var(--text3)" }}>{k}</span>
              <span style={{ color: "var(--text)", fontWeight: 500 }}>{v}</span>
            </div>
          ))}
          <div style={{ marginTop: "1.25rem", display: "flex", gap: 8 }}>
            <Btn onClick={() => { setViewTarget(null); openEdit(viewTarget); }} style={{ flex: 1 }}>Edit Profile</Btn>
            <Btn v="ghost" onClick={() => setViewTarget(null)} style={{ flex: 1 }}>Close</Btn>
          </div>
        </Modal>
      )}

      {/* Delete Confirm */}
      {deleteTarget && (
        <Modal title="Delete Customer" onClose={() => setDeleteTarget(null)}>
          <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: "1.5rem" }}>
            Are you sure you want to delete <strong style={{ color: "var(--white)" }}>{deleteTarget.name}</strong>? This cannot be undone.
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn v="danger" onClick={handleDelete} style={{ flex: 1 }}>Yes, Delete</Btn>
            <Btn v="ghost" onClick={() => setDeleteTarget(null)} style={{ flex: 1 }}>Cancel</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
