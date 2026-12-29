import { useEffect, useState } from "react";
import { API_URL, useAuth } from "./AuthContext";

const TICKERS = ["TJH", "ENERGY", "WOODCATS", "WISYNCO", "SVL", "SEP", "JBG", "HONBUN", "DOLLA", "KW"];

export default function MyPortfolio() {
  const { token, user, login, register, logout } = useAuth();
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [authError, setAuthError] = useState("");

  const [holdings, setHoldings] = useState([]);
  const [ticker, setTicker] = useState("TJH");
  const [shares, setShares] = useState("");
  const [avgCost, setAvgCost] = useState("");
  const [status, setStatus] = useState("");

  const loadPortfolio = async () => {
    if (!token) return;
    const res = await fetch(`${API_URL}/api/portfolio`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setHoldings(data.portfolio || []);
    }
  };

  useEffect(() => {
    loadPortfolio();
  }, [token]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      if (mode === "login") await login(username, password);
      else await register(username, password, inviteCode);
      setPassword("");
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/api/portfolio`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ ticker, shares: Number(shares), avg_cost: Number(avgCost || 0) }),
    });
    if (res.ok) {
      setStatus(`Saved ${ticker}`);
      setShares("");
      setAvgCost("");
      loadPortfolio();
    }
  };

  const handleRemove = async (t) => {
    await fetch(`${API_URL}/api/portfolio/${t}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    loadPortfolio();
  };

  const handleCleanAll = async () => {
    if (!window.confirm("Wipe your entire portfolio? This cannot be undone.")) return;
    await fetch(`${API_URL}/api/portfolio/clear`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    setStatus("Portfolio cleared.");
    loadPortfolio();
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto bg-black/80 border border-emerald-500/40 rounded-lg p-6 text-emerald-100 font-mono">
        <h2 className="text-lg text-emerald-400 mb-4 tracking-wider">
          {mode === "login" ? "// USER LOGIN" : "// CREATE ACCOUNT"}
        </h2>
        <form onSubmit={handleAuth} className="space-y-3">
          <input
            className="w-full bg-zinc-950 border border-emerald-500/30 rounded px-3 py-2 text-sm focus:border-emerald-400 outline-none"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            type="password"
            className="w-full bg-zinc-950 border border-emerald-500/30 rounded px-3 py-2 text-sm focus:border-emerald-400 outline-none"
            placeholder="Password (6+ chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {mode === "register" && (
            <input
              className="w-full bg-zinc-950 border border-emerald-500/30 rounded px-3 py-2 text-sm focus:border-emerald-400 outline-none"
              placeholder="Invite code (if required)"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
            />
          )}
          {authError && <p className="text-red-400 text-xs">{authError}</p>}
          <button className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-2 rounded text-sm">
            {mode === "login" ? "ACCESS PORTFOLIO" : "REGISTER"}
          </button>
        </form>
        <button
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          className="mt-4 text-xs text-emerald-400/80 hover:text-emerald-300 underline"
        >
          {mode === "login" ? "Need an account? Sign up" : "Already have an account? Log in"}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-black/80 border border-emerald-500/40 rounded-lg p-5 text-emerald-100 font-mono">
      <div className="flex items-center justify-between border-b border-emerald-500/20 pb-3 mb-4">
        <span className="text-emerald-400 text-sm">USER: {user.username.toUpperCase()}</span>
        <div className="flex gap-2">
          <button
            onClick={handleCleanAll}
            className="text-xs px-3 py-1 border border-red-500/50 text-red-400 hover:bg-red-500/10 rounded"
          >
            CLEAN PORTFOLIO
          </button>
          <button
            onClick={logout}
            className="text-xs px-3 py-1 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10 rounded"
          >
            LOGOUT
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        <select
          value={ticker}
          onChange={(e) => setTicker(e.target.value)}
          className="bg-zinc-950 border border-emerald-500/30 rounded px-2 py-2 text-sm"
        >
          {TICKERS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <input
          type="number"
          step="any"
          placeholder="Shares"
          value={shares}
          onChange={(e) => setShares(e.target.value)}
          className="bg-zinc-950 border border-emerald-500/30 rounded px-2 py-2 text-sm"
          required
        />
        <input
          type="number"
          step="any"
          placeholder="Avg Cost (J$)"
          value={avgCost}
          onChange={(e) => setAvgCost(e.target.value)}
          className="bg-zinc-950 border border-emerald-500/30 rounded px-2 py-2 text-sm"
        />
        <button className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded text-sm py-2">
          SAVE
        </button>
      </form>

      {status && <p className="text-xs text-emerald-400 mb-3">{status}</p>}

      {holdings.length === 0 ? (
        <p className="text-xs text-emerald-500/60 py-4 text-center">Portfolio is empty. Add a JSE ticker above.</p>
      ) : (
        <div className="space-y-2">
          {holdings.map((h) => (
            <div key={h.ticker} className="flex items-center justify-between bg-zinc-950 border border-emerald-500/20 rounded px-3 py-2 text-sm">
              <div>
                <span className="text-emerald-400 font-bold">{h.ticker}</span>
                <span className="ml-3 text-zinc-300">{h.shares} shares</span>
                {h.avg_cost > 0 && <span className="ml-3 text-zinc-500">@ J${h.avg_cost}</span>}
              </div>
              <button
                onClick={() => handleRemove(h.ticker)}
                className="text-xs text-red-400 hover:text-red-300"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
