import React, { useState } from "react";
import Dashboard from "./pages/Dashboard";
import Rooms from "./pages/Rooms";
import Bookings from "./pages/Bookings";
import Customers from "./pages/Customers";
import Revenue from "./pages/Revenue";
import HousekeepingManager from "./pages/HousekeepingManager";
import Maintenance from "./pages/Maintenance";
import SearchRooms from "./pages/SearchRooms";
import MyBookings from "./pages/MyBookings";
import Loyalty from "./pages/Loyalty";
import FoodService from "./pages/FoodService";
import HKTasks from "./pages/HKTasks";
import HKStats from "./pages/HKStats";
import Spa from "./pages/Spa";
import { ToastContainer } from "./components/Toast";

const NAV = {
  manager: [
    { key: "dashboard",    icon: "▦",  label: "Dashboard" },
    { key: "rooms",        icon: "⬡",  label: "Rooms" },
    { key: "bookings",     icon: "📋", label: "Bookings" },
    { key: "customers",    icon: "👤", label: "Customers" },
    { key: "revenue",      icon: "₹",  label: "Revenue" },
    { key: "housekeeping", icon: "✦",  label: "Housekeeping" },
    { key: "maintenance",  icon: "🔧", label: "Maintenance" },
  ],
  customer: [
    { key: "search",      icon: "⌕",  label: "Search Rooms" },
    { key: "my-bookings", icon: "📋", label: "My Bookings" },
    { key: "loyalty",     icon: "★",  label: "Loyalty" },
    { key: "food",        icon: "◉",  label: "Food Service" },
    { key: "spa",         icon: "✨",  label: "Spa & Wellness" },
  ],
  housekeeping: [
    { key: "hk-tasks", icon: "✦", label: "Cleaning Tasks" },
    { key: "hk-stats", icon: "▦", label: "My Stats" },
  ],
};

const DEMO_STAFF = [
  { id: "H001", name: "Ravi Kumar" },
  { id: "H002", name: "Sunita Devi" },
  { id: "H003", name: "Mohan Das" },
];

/* ─── Role Selection Screen ───────────────────────────────────────────── */
function RoleSelect({ onSelect }) {
  const [hovered, setHovered] = useState(null);
  const roles = [
    { r: "manager",      l: "Manager",      s: "Full analytics & operations", i: "◈", color: "var(--purple-bright)" },
    { r: "customer",     l: "Guest Portal", s: "Book rooms & manage stay",    i: "⬟", color: "var(--pink)" },
    { r: "housekeeping", l: "Housekeeping", s: "Cleaning tasks & tracking",   i: "✦", color: "var(--blue)" },
  ];
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40, background: "radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.3) 0%, var(--bg) 65%)" }}>
      <div style={{ marginBottom: "3rem", textAlign: "center" }} className="animate-slide-up">
        <div style={{ fontFamily: "Playfair Display, serif", fontSize: 52, background: "linear-gradient(135deg, var(--gold), var(--gold-light))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: 6, marginBottom: 8, textShadow: "var(--glow-gold)" }}>
          GRANDEUR
        </div>
        <div style={{ fontSize: 13, color: "var(--text3)", letterSpacing: "0.3em", textTransform: "uppercase" }}>Hotel & Resorts</div>
        <div style={{ width: 80, height: 2, background: "linear-gradient(90deg, transparent, var(--gold), transparent)", margin: "1.5rem auto" }} />
        <div style={{ fontSize: 15, color: "var(--text3)" }}>Select your role to continue</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 24, width: "100%", maxWidth: 780 }} className="animate-slide-up" style={{ animationDelay: "0.1s" }}>
        {roles.map((x, i) => (
          <button key={x.r} onClick={() => onSelect(x.r)}
            onMouseEnter={() => setHovered(x.r)} onMouseLeave={() => setHovered(null)}
            className="glass"
            style={{
              borderRadius: 24, padding: "3rem 1.5rem", cursor: "pointer", textAlign: "center",
              transition: "all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)", 
              transform: hovered === x.r ? "translateY(-6px) scale(1.02)" : "translateY(0) scale(1)",
              boxShadow: hovered === x.r ? "var(--glow-gold)" : "0 4px 20px rgba(0,0,0,0.2)",
              borderColor: hovered === x.r ? "var(--gold)" : "var(--border)"
            }}>
            <div style={{ fontSize: 38, color: hovered === x.r ? "var(--gold-light)" : x.color, marginBottom: 16, transition: "color 0.3s" }}>{x.i}</div>
            <div style={{ fontFamily: "Playfair Display, serif", fontSize: 19, color: "var(--white)", marginBottom: 10, letterSpacing: 1 }}>{x.l}</div>
            <div style={{ fontSize: 13, color: "var(--text3)", lineHeight: 1.6 }}>{x.s}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── Staff Picker for Housekeeping ──────────────────────────────────── */
function StaffSelect({ onSelect }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40, background: "radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.25) 0%, var(--bg) 65%)" }}>
      <div style={{ marginBottom: "2rem", textAlign: "center" }}>
        <div style={{ fontFamily: "Playfair Display, serif", fontSize: 28, color: "var(--purple-light)", marginBottom: 6 }}>Select Staff Member</div>
        <div style={{ fontSize: 13, color: "var(--text3)" }}>Choose your profile to continue</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, width: "100%", maxWidth: 500 }}>
        {DEMO_STAFF.map(u => (
          <button key={u.id} onClick={() => onSelect(u)}
            style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "1.25rem", cursor: "pointer", textAlign: "center", transition: "all 0.15s" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--border2)"; e.currentTarget.style.background = "var(--surface2)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.background = "var(--surface)"; }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: "linear-gradient(135deg, var(--purple), var(--purple-dark))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 600, color: "#fff", margin: "0 auto 10px" }}>
              {u.name.split(" ").map(n => n[0]).join("")}
            </div>
            <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text)" }}>{u.name}</div>
            <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 2 }}>{u.id}</div>
          </button>
        ))}
      </div>
      <button onClick={() => onSelect(null)} style={{ marginTop: "1.5rem", background: "none", border: "none", color: "var(--text3)", fontSize: 13, cursor: "pointer" }}>← Back</button>
    </div>
  );
}

/* ─── Customer Login / Register ──────────────────────────────────────── */
function CustomerLogin({ onSelect }) {
  const [mode, setMode] = useState("login"); // login | register
  const [phone, setPhone] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!phone.trim()) { setErr("Enter your phone number"); return; }
    setLoading(true); setErr("");
    try {
      const customers = await fetch("/api/customers").then(r => r.json());
      const found = customers.find(c => c.phone === phone.trim());
      if (!found) { setErr("No customer found with this phone number. Please register first."); return; }
      onSelect({ id: found.id, name: found.name });
    } catch { setErr("Server error. Is the backend running?"); }
    finally { setLoading(false); }
  };

  const handleRegister = async () => {
    if (!form.name || !form.phone || !form.email) { setErr("Name, phone and email are required"); return; }
    setLoading(true); setErr("");
    try {
      const res = await fetch("/api/customers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { setErr(data.error); return; }
      onSelect({ id: data.id, name: data.name });
    } catch { setErr("Server error."); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40, background: "radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.25) 0%, var(--bg) 65%)" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ fontFamily: "Playfair Display, serif", fontSize: 28, color: "var(--purple-light)", marginBottom: 6 }}>Guest Portal</div>
          <div style={{ fontSize: 13, color: "var(--text3)" }}>{mode === "login" ? "Sign in with your phone number" : "Create your guest account"}</div>
        </div>

        <div className="glass animate-slide-up" style={{ borderRadius: 24, padding: "2.5rem", boxShadow: "0 8px 32px rgba(0,0,0,0.3)" }}>
          <div style={{ display: "flex", gap: 8, marginBottom: "2rem", background: "rgba(0,0,0,0.2)", borderRadius: 12, padding: 6 }}>
            {["login", "register"].map(m => (
              <button key={m} onClick={() => { setMode(m); setErr(""); }} style={{
                flex: 1, padding: "10px", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 500,
                background: mode === m ? "linear-gradient(135deg, var(--gold-dark), var(--gold))" : "transparent",
                color: mode === m ? "#fff" : "var(--text3)", transition: "all 0.3s",
                boxShadow: mode === m ? "var(--glow-gold)" : "none"
              }}>{m === "login" ? "Sign In" : "Register"}</button>
            ))}
          </div>

          {err && <div style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.3)", borderRadius: 12, padding: "12px 16px", color: "var(--red)", fontSize: 13, marginBottom: "1.5rem" }}>{err}</div>}

          {mode === "login" ? (
            <div className="animate-fade-in">
              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ fontSize: 13, color: "var(--text2)", display: "block", marginBottom: 8, fontWeight: 500 }}>Phone Number</label>
                <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Enter your registered phone" onKeyDown={e => e.key === "Enter" && handleLogin()} />
              </div>
              <button onClick={handleLogin} disabled={loading} style={{ width: "100%", padding: "14px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, var(--gold-dark) 0%, var(--gold) 100%)", color: "#fff", fontSize: 15, fontWeight: 600, cursor: "pointer", boxShadow: "0 4px 14px rgba(212,175,55,0.3)" }}>
                {loading ? "Signing in…" : "Sign In →"}
              </button>
            </div>
          ) : (
            <div className="animate-fade-in">
              {[["name","Full Name",true],["phone","Phone Number",true],["email","Email Address",true],["address","Address",false]].map(([k, lbl, req]) => (
                <div key={k} style={{ marginBottom: "1.25rem" }}>
                  <label style={{ fontSize: 13, color: "var(--text2)", display: "block", marginBottom: 8, fontWeight: 500 }}>{lbl}{req && <span style={{ color: "var(--red)" }}> *</span>}</label>
                  <input value={form[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))} placeholder={`Enter ${lbl.toLowerCase()}`} />
                </div>
              ))}
              <button onClick={handleRegister} disabled={loading} style={{ width: "100%", padding: "14px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, var(--gold-dark) 0%, var(--gold) 100%)", color: "#fff", fontSize: 15, fontWeight: 600, cursor: "pointer", boxShadow: "0 4px 14px rgba(212,175,55,0.3)" }}>
                {loading ? "Creating…" : "Create Account →"}
              </button>
            </div>
          )}
        </div>
        <button className="animate-fade-in" onClick={() => onSelect(null)} style={{ display: "block", margin: "1.5rem auto 0", background: "none", border: "none", color: "var(--text3)", fontSize: 14, cursor: "pointer" }}>← Back to roles</button>
      </div>
    </div>
  );
}

/* ─── Page Router ─────────────────────────────────────────────────────── */
function PageRouter({ page, userId }) {
  switch (page) {
    case "dashboard":    return <Dashboard />;
    case "rooms":        return <Rooms />;
    case "bookings":     return <Bookings />;
    case "customers":    return <Customers />;
    case "revenue":      return <Revenue />;
    case "housekeeping": return <HousekeepingManager />;
    case "maintenance":  return <Maintenance />;
    case "search":       return <SearchRooms customerId={userId} />;
    case "my-bookings":  return <MyBookings customerId={userId} />;
    case "loyalty":      return <Loyalty customerId={userId} />;
    case "food":         return <FoodService customerId={userId} />;
    case "spa":          return <Spa customerId={userId} />;
    case "hk-tasks":     return <HKTasks staffId={userId} />;
    case "hk-stats":     return <HKStats staffId={userId} />;
    default:             return <Dashboard />;
  }
}

/* ─── Main App ────────────────────────────────────────────────────────── */
export default function App() {
  const [role, setRole] = useState(null);
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("");

  const handleRoleSelect = (r) => {
    setRole(r);
    if (r === "manager") { setUser({ id: "manager", name: "Hotel Manager" }); setPage("dashboard"); }
  };

  const handleUserSelect = (u) => {
    if (!u) { setRole(null); return; }
    setUser(u);
    setPage(role === "customer" ? "search" : "hk-tasks");
  };

  if (!role) return <RoleSelect onSelect={handleRoleSelect} />;
  if (!user && role === "customer") return <CustomerLogin onSelect={handleUserSelect} />;
  if (!user && role === "housekeeping") return <StaffSelect onSelect={handleUserSelect} />;

  const navItems = NAV[role];

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <aside style={{
        width: 260, flexShrink: 0, position: "sticky", top: 0, height: "100vh",
        display: "flex", flexDirection: "column",
        background: "rgba(20, 5, 40, 0.8)", backdropFilter: "blur(20px)",
        borderRight: "1px solid var(--border)", zIndex: 10
      }}>
        {/* Logo */}
        <div style={{ padding: "2rem 1.75rem 1.5rem" }}>
          <div style={{ fontFamily: "Playfair Display, serif", fontSize: 24, background: "linear-gradient(135deg, var(--gold), var(--gold-light))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: 2, marginBottom: 4 }}>GRANDEUR</div>
          <div style={{ fontSize: 10, color: "var(--text4)", letterSpacing: "0.2em", textTransform: "uppercase" }}>Hotel & Resorts</div>
        </div>

        {/* Role badge */}
        <div style={{ padding: "0 1.25rem", marginBottom: "1.5rem" }}>
          <div className="glass" style={{ borderRadius: 12, padding: "12px 16px" }}>
            <div style={{ fontSize: 10, color: "var(--text4)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Logged in as</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: "var(--gold-light)", marginBottom: 2 }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "capitalize" }}>{role}</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "0 0.75rem", overflowY: "auto" }}>
          {navItems.map(n => {
            const active = page === n.key;
            return (
              <button key={n.key} onClick={() => setPage(n.key)} style={{
                display: "flex", alignItems: "center", gap: 12, width: "100%",
                padding: "12px 16px", borderRadius: 12, marginBottom: 4,
                background: active ? "linear-gradient(135deg, rgba(212,175,55,0.15) 0%, rgba(212,175,55,0.05) 100%)" : "transparent",
                border: active ? "1px solid rgba(212,175,55,0.3)" : "1px solid transparent",
                color: active ? "var(--gold-light)" : "var(--text3)",
                fontSize: 14, fontWeight: active ? 500 : 400,
                transition: "all 0.2s ease", textAlign: "left", cursor: "pointer",
                boxShadow: active ? "var(--glow-gold)" : "none"
              }}
              onMouseEnter={e => { if(!active) { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.color = "var(--text2)"; }}}
              onMouseLeave={e => { if(!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--text3)"; }}}>
                <span style={{ fontSize: 16, width: 22, textAlign: "center", filter: active ? "drop-shadow(0 0 5px rgba(212,175,55,0.5))" : "none" }}>{n.icon}</span>
                {n.label}
              </button>
            );
          })}
        </nav>

        {/* Switch role */}
        <div style={{ padding: "1.25rem" }}>
          <button onClick={() => { setRole(null); setUser(null); }} style={{ width: "100%", padding: "12px", background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)", color: "var(--text3)", borderRadius: 12, fontSize: 13, cursor: "pointer", transition: "all 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(212,175,55,0.1)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.03)"}>
            ← Switch Role
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, padding: "2rem", overflowY: "auto", minWidth: 0, background: "radial-gradient(ellipse at 30% 20%, rgba(124,58,237,0.08) 0%, var(--bg) 60%)" }}>
        <PageRouter page={page} userId={user?.id} />
      </main>
      <ToastContainer />
    </div>
  );
}
