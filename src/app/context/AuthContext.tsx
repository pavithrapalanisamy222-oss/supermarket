"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface Customer {
  id: number;
  username: string;
  phone_number: string | null;
  full_name: string;
}

interface AuthTokens {
  access: string;
  refresh: string;
}

interface LoginResponse {
  user: Customer;
  tokens: AuthTokens;
  is_new_user: boolean;
}

interface AuthContextType {
  user: Customer | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api";

// Get a new access token using the saved refresh token.
export async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = localStorage.getItem("supermart_refresh");

  if (!refreshToken) {
    return null;
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/auth/token/refresh/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          refresh: refreshToken,
        }),
      }
    );

    if (!response.ok) {
      return null;
    }

    const data = await response.json();

    if (!data.access) {
      return null;
    }

    localStorage.setItem("supermart_access", data.access);

    return data.access;
  } catch (error) {
    console.error("Token refresh failed:", error);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Customer | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        let accessToken = localStorage.getItem("supermart_access");

        if (!accessToken) {
          setUser(null);
          return;
        }

        let response = await fetch(`${API_BASE_URL}/auth/profile/`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        // If access token expired, refresh it and retry.
        if (response.status === 401) {
          accessToken = await refreshAccessToken();

          if (!accessToken) {
            localStorage.removeItem("supermart_access");
            localStorage.removeItem("supermart_refresh");
            setUser(null);
            return;
          }

          response = await fetch(`${API_BASE_URL}/auth/profile/`, {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          });
        }

        if (!response.ok) {
          setUser(null);
          return;
        }

        const customer: Customer = await response.json();
        setUser(customer);
      } catch (error) {
        console.error("Unable to load customer profile:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);

  const login = (data: LoginResponse) => {
    localStorage.setItem("supermart_access", data.tokens.access);
    localStorage.setItem("supermart_refresh", data.tokens.refresh);

    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem("supermart_access");
    localStorage.removeItem("supermart_refresh");

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}