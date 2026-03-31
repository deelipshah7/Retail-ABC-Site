import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, setAuthTokenGetter } from "@workspace/api-client-react";

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (user: User, token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("abc_user");
    const storedToken = localStorage.getItem("abc_auth_token");
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
      setAuthTokenGetter(() => storedToken);
    }
  }, []);

  const login = (newUser: User, newToken: string) => {
    setUser(newUser);
    setToken(newToken);
    localStorage.setItem("abc_user", JSON.stringify(newUser));
    localStorage.setItem("abc_auth_token", newToken);
    setAuthTokenGetter(() => newToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("abc_user");
    localStorage.removeItem("abc_auth_token");
    setAuthTokenGetter(() => null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
