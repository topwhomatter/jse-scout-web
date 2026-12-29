import { createContext, useContext, useState } from "react";

export const API_URL = "https://jse-scout-api.jse-scout-api.lopeztheodore041.workers.dev";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("jse_token") || "");
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("jse_user");
    return saved ? JSON.parse(saved) : null;
  });

  const saveSession = (newToken, newUser) => {
    localStorage.setItem("jse_token", newToken);
    localStorage.setItem("jse_user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const login = async (username, password) => {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Login failed");
    saveSession(data.token, data.user);
  };

  const register = async (username, password, inviteCode = "") => {
    const res = await fetch(`${API_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, inviteCode }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Registration failed");
    saveSession(data.token, data.user);
  };

  const logout = () => {
    localStorage.removeItem("jse_token");
    localStorage.removeItem("jse_user");
    setToken("");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
