import React, { useState, useEffect } from "react";

/**
 * Props:
 * - user: { name, email, id } (optional)
 * - setView(viewName) : function to change main view in App
 * - onLogout() : function to call when logging out (App should clear token)
 */
export default function Navbar({ user, setView, onLogout }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    // initialise theme based on document or saved preference
    const saved = localStorage.getItem("ss_theme");
    const prefersDark = saved === "dark" || (!saved && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setDark(prefersDark);
    document.documentElement.setAttribute("data-theme", prefersDark ? "dark" : "light");
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
    localStorage.setItem("ss_theme", next ? "dark" : "light");
  }

  function handleNav(v) {
    if (typeof setView === "function") setView(v);
    // scroll to top of main area
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleLogout() {
    // allow parent to clear token/state
    if (typeof onLogout === "function") onLogout();
    else {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.reload();
    }
  }

  const userName = (user && user.name) || (() => {
    try { const u = JSON.parse(localStorage.getItem("user") || "null"); return u?.name || null; } catch { return null; }
  })();

  return (
    <nav className="navbar">
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 10,
            background: "linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.06))",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 6px 18px rgba(0,0,0,0.08)"
          }}>
            <strong style={{ color: "white", fontSize: 18 }}>SS</strong>
          </div>
          <h1 style={{ margin: 0, color: "white", fontSize: 20 }}>SlotSwapper</h1>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div className="nav-links" style={{ display: "flex", gap: 10 }}>
          <a href="#dashboard" onClick={(e)=>{ e.preventDefault(); handleNav("dashboard"); }}>Dashboard</a>
          <a href="#marketplace" onClick={(e)=>{ e.preventDefault(); handleNav("marketplace"); }}>Marketplace</a>
          <a href="#requests" onClick={(e)=>{ e.preventDefault(); handleNav("requests"); }}>Requests</a>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button className="btn btn-accent" onClick={() => handleNav("create")}>+ New Event</button>

          <button
            title={dark ? "Switch to light" : "Switch to dark"}
            className="theme-toggle btn"
            onClick={toggleTheme}
            style={{
              background: "transparent",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "white",
              padding: "8px 10px",
              borderRadius: 10
            }}
          >
            {dark ? "🌙" : "☀️"}
          </button>

          <div style={{
            display: "flex", alignItems: "center", gap: 10,
            background: "rgba(255,255,255,0.12)", padding: "6px 10px", borderRadius: 10
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 8,
              background: "linear-gradient(90deg, rgba(255,255,255,0.08), rgba(255,255,255,0.04))",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 600
            }}>
              {userName ? userName.charAt(0).toUpperCase() : "U"}
            </div>
            <div style={{ color: "white", fontWeight: 600, marginRight: 8 }}>
              {userName || "User"}
            </div>
            <button className="btn btn-danger" onClick={handleLogout} style={{ padding: "8px 12px", borderRadius: 10 }}>
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
