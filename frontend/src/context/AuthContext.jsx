import { createContext, useContext, useState } from "react";
import { api } from "../lib/api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("gymflow_user")); } catch { return null; }
  });

  const save = ({ token, user }) => {
    localStorage.setItem("gymflow_token", token);
    localStorage.setItem("gymflow_user", JSON.stringify(user));
    setUser(user);
    return user;
  };

  const login = async (email, password) =>
    save(await api("/auth/login", { method: "POST", body: { email, password } }));
  const register = async (form) =>
    save(await api("/auth/register", { method: "POST", body: form }));
  const logout = () => {
    localStorage.removeItem("gymflow_token");
    localStorage.removeItem("gymflow_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
