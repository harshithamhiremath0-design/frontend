import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apiRequest, ApiError, TOKEN_KEY } from "../api";
import type { AuthResponse, User } from "../types";

const USER_KEY = "appointment-booking-user";

interface SignupDetails {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

interface LoginDetails {
  email: string;
  password: string;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (details: LoginDetails) => Promise<void>;
  signup: (details: SignupDetails) => Promise<string>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getStoredUser(): User | null {
  const savedUser = localStorage.getItem(USER_KEY);
  if (!savedUser) {
    return null;
  }

  try {
    const value: unknown = JSON.parse(savedUser);
    if (
      typeof value === "object" &&
      value !== null &&
      "id" in value &&
      "name" in value &&
      "email" in value &&
      typeof value.id === "string" &&
      typeof value.name === "string" &&
      typeof value.email === "string"
    ) {
      return {
        id: value.id,
        name: value.name,
        email: value.email,
        ...("phone" in value && typeof value.phone === "string"
          ? { phone: value.phone }
          : {}),
      };
    }
  } catch {
    localStorage.removeItem(USER_KEY);
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_KEY),
  );
  const [user, setUser] = useState<User | null>(getStoredUser);
  const [isLoading, setIsLoading] = useState(
    () => Boolean(localStorage.getItem(TOKEN_KEY)),
  );

  useEffect(() => {
    let active = true;
    if (!token) {
      setIsLoading(false);
      setUser(null);
      return () => {
        active = false;
      };
    }

    setIsLoading(true);
    apiRequest<{ user: User }>("/auth/profile", { token })
      .then(({ user: currentUser }) => {
        if (!active) {
          return;
        }
        setUser(currentUser);
        localStorage.setItem(USER_KEY, JSON.stringify(currentUser));
      })
      .catch((caught: unknown) => {
        if (!active) {
          return;
        }
        if (caught instanceof ApiError && [401, 404].includes(caught.status)) {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
          setToken(null);
          setUser(null);
          return;
        }
        setUser(getStoredUser());
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function login(details: LoginDetails): Promise<void> {
    const result = await apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: details,
      token: null,
    });

    if (!result.token) {
      throw new Error("The login response did not include an authentication token.");
    }
    localStorage.setItem(TOKEN_KEY, result.token);
    localStorage.setItem(USER_KEY, JSON.stringify(result.user));
    setUser(result.user);
    setToken(result.token);
  }

  async function signup(details: SignupDetails): Promise<string> {
    const result = await apiRequest<AuthResponse>("/auth/signup", {
      method: "POST",
      body: details,
      token: null,
    });
    return result.message;
  }

  function logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }

  const value = useMemo(
    () => ({ user, token, isLoading, login, signup, logout }),
    [user, token, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
