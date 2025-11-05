import React, { useState, useEffect } from "react";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Dashboard from "./components/Dashboard";
import Marketplace from "./components/Marketplace";
import Requests from "./components/Requests";
import Navbar from "./components/Navbar";
import CreateEvents from "./components/CreateEvents"; // ✅ Add this line

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("user");
      return stored && stored !== "undefined" ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [view, setView] = useState("dashboard");

  useEffect(() => {
    if (!token) {
      setUser(null);
      localStorage.removeItem("user");
    }
  }, [token]);

  // 👇 Show Login/Signup if not logged in
  if (!token)
    return (
      <div className="auth-container">
        <h1>SlotSwapper</h1>
        <div className="auth-forms">
          <Login
            onAuth={(t, u) => {
              localStorage.setItem("token", t);
              localStorage.setItem("user", JSON.stringify(u));
              setToken(t);
              setUser(u);
            }}
          />
          <Signup
            onAuth={(t, u) => {
              localStorage.setItem("token", t);
              localStorage.setItem("user", JSON.stringify(u));
              setToken(t);
              setUser(u);
            }}
          />
        </div>
      </div>
    );

  // 👇 Show Navbar and views after login
  return (
    <div className="app">
      <Navbar
        user={user}
        setView={setView}
        onLogout={() => {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setToken(null);
          setUser(null);
        }}
      />

      <main style={{ padding: "20px" }}>
        {view === "dashboard" && <Dashboard token={token} />}
        {view === "marketplace" && <Marketplace token={token} />}
        {view === "requests" && <Requests token={token} />}
        {view === "create" && <CreateEvents token={token} setView={setView} />} {/* ✅ Added this */}
      </main>
    </div>
  );
}

export default App;
