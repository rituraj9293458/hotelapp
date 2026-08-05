import React, { useState, useCallback, useEffect } from "react";

export const fmt = (n) => Number(n || 0).toLocaleString("en-IN");

export const Card = ({ children, style = {}, glow = false }) => (
  <div style={{
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: 16,
    padding: "1.25rem",
    boxShadow: glow ? "var(--glow)" : "none",
    ...style
  }}>{children}</div>
);

export const GlassCard = ({ children, style = {} }) => (
  <div style={{
    background: "linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(59,7,100,0.3) 100%)",
    border: "1px solid var(--border2)",
    borderRadius: 16,
    padding: "1.25rem",
    backdropFilter: "blur(10px)",
    ...style
  }}>{children}</div>
);

export const Metric = ({ label, value, color = "var(--purple-light)", sub, icon }) => (
  <div style={{
    background: "linear-gradient(135deg, var(--surface2) 0%, var(--surface3) 100%)",
    border: "1px solid var(--border)",
    borderRadius: 14,
    padding: "1.1rem 1.25rem",
    position: "relative",
    overflow: "hidden"
  }}>
    <div style={{ position: "absolute", top: -10, right: -10, fontSize: 48, opacity: 0.06, color: "var(--purple-bright)" }}>{icon || "◈"}</div>
    <div style={{ fontSize: 11, color: "var(--text3)", letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 8, fontWeight: 500 }}>{label}</div>
    <div style={{ fontSize: 26, fontWeight: 700, color, fontFamily: "Playfair Display, serif", letterSpacing: 0.5 }}>{value}</div>
    {sub && <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 4 }}>{sub}</div>}
  </div>
);

export const Btn = ({ children, onClick, v = "primary", style = {}, disabled = false, type = "button" }) => {
  const styles = {
    primary: { background: "linear-gradient(135deg, var(--purple) 0%, var(--purple-dark) 100%)", color: "#fff", border: "none", boxShadow: "0 4px 14px rgba(124,58,237,0.4)" },
    bright: { background: "linear-gradient(135deg, var(--purple-bright) 0%, var(--purple) 100%)", color: "#fff", border: "none", boxShadow: "0 4px 14px rgba(139,92,246,0.5)" },
    outline: { background: "transparent", color: "var(--purple-light)", border: "1px solid var(--border2)" },
    ghost: { background: "transparent", color: "var(--text3)", border: "1px solid var(--border)" },
    white: { background: "rgba(255,255,255,0.1)", color: "var(--white)", border: "1px solid rgba(255,255,255,0.25)" },
    danger: { background: "rgba(248,113,113,0.12)", color: "var(--red)", border: "1px solid rgba(248,113,113,0.35)" },
    success: { background: "rgba(52,211,153,0.12)", color: "var(--green)", border: "1px solid rgba(52,211,153,0.35)" },
    amber: { background: "rgba(251,191,36,0.12)", color: "var(--amber)", border: "1px solid rgba(251,191,36,0.35)" },
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} style={{
      padding: "9px 18px", borderRadius: 10, fontSize: 13, fontWeight: 500,
      transition: "all 0.15s", opacity: disabled ? 0.45 : 1, cursor: disabled ? "not-allowed" : "pointer",
      ...styles[v] || styles.primary, ...style
    }}>{children}</button>
  );
};

export const Modal = ({ title, onClose, children, size = "md" }) => (
  <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(4px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
    <div style={{
      background: "linear-gradient(160deg, var(--surface) 0%, var(--velvet-mid) 100%)",
      border: "1px solid var(--border2)", borderRadius: 20, padding: "2rem",
      width: "100%", maxWidth: size === "lg" ? 700 : 540, maxHeight: "90vh", overflowY: "auto",
      boxShadow: "0 25px 60px rgba(0,0,0,0.6), var(--glow)"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h2 style={{ fontFamily: "Playfair Display, serif", fontSize: 20, color: "var(--purple-light)", letterSpacing: 0.5 }}>{title}</h2>
        <button onClick={onClose} style={{ background: "var(--surface3)", border: "none", color: "var(--text2)", width: 32, height: 32, borderRadius: "50%", cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
      </div>
      {children}
    </div>
  </div>
);

export const FR = ({ label, children, required }) => (
  <div style={{ marginBottom: "1rem" }}>
    <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 6, fontWeight: 500 }}>
      {label} {required && <span style={{ color: "var(--red)" }}>*</span>}
    </label>
    {children}
  </div>
);

export const Badge = ({ children, type = "default" }) => {
  const styles = {
    default:   { bg: "rgba(139,92,246,0.15)", color: "var(--purple-light)" },
    available: { bg: "rgba(52,211,153,0.15)", color: "var(--green)" },
    occupied:  { bg: "rgba(248,113,113,0.15)", color: "var(--red)" },
    cleaning:  { bg: "rgba(251,191,36,0.15)", color: "var(--amber)" },
    active:    { bg: "rgba(96,165,250,0.15)", color: "var(--blue)" },
    pink:      { bg: "rgba(244,114,182,0.15)", color: "var(--pink)" },
    white:     { bg: "rgba(255,255,255,0.1)", color: "var(--white)" },
  };
  const s = styles[type] || styles.default;
  return (
    <span style={{ background: s.bg, color: s.color, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 500, whiteSpace: "nowrap", display: "inline-block" }}>{children}</span>
  );
};

export const Table = ({ cols, rows, loading }) => (
  <div style={{ overflowX: "auto" }}>
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
      <thead>
        <tr style={{ borderBottom: "1px solid var(--border2)" }}>
          {cols.map(c => <th key={c} style={{ padding: "10px 12px", textAlign: "left", color: "var(--text3)", fontWeight: 600, fontSize: 11, letterSpacing: "0.07em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{c}</th>)}
        </tr>
      </thead>
      <tbody>
        {loading ? (
          <tr><td colSpan={cols.length} style={{ padding: "2.5rem", textAlign: "center", color: "var(--text3)" }}>
            <div style={{ display: "inline-block", width: 20, height: 20, border: "2px solid var(--border2)", borderTopColor: "var(--purple-bright)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          </td></tr>
        ) : rows.length === 0 ? (
          <tr><td colSpan={cols.length} style={{ padding: "3rem", textAlign: "center", color: "var(--text4)" }}>
            <div style={{ fontSize: 32, marginBottom: 8, opacity: 0.4 }}>◈</div>
            No records found
          </td></tr>
        ) : rows.map((row, i) => (
          <tr key={i} style={{ borderBottom: "1px solid var(--border)", transition: "background 0.1s" }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(139,92,246,0.05)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
            {row.map((cell, j) => <td key={j} style={{ padding: "11px 12px", color: "var(--text)" }}>{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

export const PageHeader = ({ title, action, subtitle }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" }}>
    <div>
      <h2 style={{ fontFamily: "Playfair Display, serif", fontSize: 22, color: "var(--white)", marginBottom: subtitle ? 4 : 0 }}>{title}</h2>
      {subtitle && <p style={{ fontSize: 13, color: "var(--text3)" }}>{subtitle}</p>}
    </div>
    {action}
  </div>
);

export const Alert = ({ children, type = "success" }) => {
  const styles = {
    success: { bg: "rgba(52,211,153,0.1)", border: "rgba(52,211,153,0.3)", color: "var(--green)" },
    error:   { bg: "rgba(248,113,113,0.1)", border: "rgba(248,113,113,0.3)", color: "var(--red)" },
    warn:    { bg: "rgba(251,191,36,0.1)", border: "rgba(251,191,36,0.3)", color: "var(--amber)" },
    info:    { bg: "rgba(96,165,250,0.1)", border: "rgba(96,165,250,0.3)", color: "var(--blue)" },
  };
  const s = styles[type] || styles.info;
  return (
    <div style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: 10, padding: "10px 14px", color: s.color, fontSize: 13, marginBottom: "1rem" }}>
      {children}
    </div>
  );
};

export const Divider = ({ label }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "1.25rem 0" }}>
    <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
    {label && <span style={{ fontSize: 11, color: "var(--text4)", textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</span>}
    <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
  </div>
);

export function useAsync(fn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const run = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await fn()); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, deps);

  useEffect(() => { run(); }, [run]);
  return { data, loading, error, reload: run };
}

export const StatBar = ({ label, value, max, color = "var(--purple-bright)" }) => (
  <div style={{ marginBottom: 14 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13 }}>
      <span style={{ color: "var(--text2)" }}>{label}</span>
      <span style={{ color, fontWeight: 600 }}>{value}</span>
    </div>
    <div style={{ height: 6, background: "var(--surface3)", borderRadius: 6, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${max ? Math.min(100, (value / max) * 100) : 0}%`, background: `linear-gradient(90deg, ${color} 0%, var(--purple-bright) 100%)`, borderRadius: 6, transition: "width 0.6s ease" }} />
    </div>
  </div>
);
