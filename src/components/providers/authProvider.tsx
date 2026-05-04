"use client";

import ApiProxy from "@/app/api/proxy";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

const LOGIN_REDIRECT_URL = "/dashboard";
const LOGOUT_REDIRECT_URL = "/";
const LOGIN_REQUIRED_URL = "/login";
const LOCAL_STORAGE_KEY = "isAuthenticated";
const LOCAL_USERNAME_KEY = "username";
const VERIFY_ACCESS_TOKEN_URL = "/api/verify";
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    // const verified = ApiProxy.get(VERIFY_ACCESS_TOKEN_URL, false);
    const storedAuthStatus = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (storedAuthStatus) {
      const storedAuthStatusInt = parseInt(storedAuthStatus);
      setIsAuthenticated(storedAuthStatusInt === 1);
    }
    const storedUser = localStorage.getItem(LOCAL_USERNAME_KEY);
    if (storedUser) {
      setUsername(storedUser);
    }
  }, []);

  const login = (username?: string) => {
    setIsAuthenticated(true);
    localStorage.setItem(LOCAL_STORAGE_KEY, "1");
    if (username) {
      localStorage.setItem(LOCAL_USERNAME_KEY, `${username}`);
      setUsername(username);
    } else {
      localStorage.removeItem(LOCAL_USERNAME_KEY);
    }
    let nextUrl = searchParams.get("next");
    nextUrl = nextUrl ? decodeURIComponent(nextUrl) : nextUrl;
    const invalidNextUrl = ["/login", "/logout"];
    const nextUrlValid =
      nextUrl && nextUrl.startsWith("/") && !invalidNextUrl.includes(nextUrl);
    if (nextUrlValid) {
      router.replace(nextUrl);
      return;
    } else {
      router.replace(LOGIN_REDIRECT_URL);
      return;
    }
  };
  const logout = () => {
    setIsAuthenticated(false);
    localStorage.setItem(LOCAL_STORAGE_KEY, "0");
    router.replace(LOGOUT_REDIRECT_URL);
  };
  const loginRequiredRedirect = async () => {
    setIsAuthenticated(false);
    localStorage.setItem(LOCAL_STORAGE_KEY, "0");
    let loginWithNextUrl = `${LOGIN_REQUIRED_URL}?next=${encodeURIComponent(pathname)}`;
    if (LOGIN_REQUIRED_URL === pathname) {
      loginWithNextUrl = LOGIN_REQUIRED_URL;
    }
    router.replace(loginWithNextUrl);
  };
  const redirectHome = () => {
    if (isAuthenticated) {
      let nextUrl = searchParams.get("next");
      nextUrl = nextUrl ? decodeURIComponent(nextUrl) : nextUrl;
      const invalidNextUrl = ["/login", "/logout"];
      const nextUrlValid =
        nextUrl && nextUrl.startsWith("/") && !invalidNextUrl.includes(nextUrl);
      if (nextUrlValid) {
        router.replace(nextUrl);
      } else {
        router.replace("/dashboard");
      }
    }
  };
  const redirectDashboard = () => {
    console.log("This is isAuthenticated: ", isAuthenticated);
    if (isAuthenticated) {
      router.replace("/dashboard");
    }
  };
  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        login,
        logout,
        loginRequiredRedirect,
        redirectHome,
        redirectDashboard,
        username,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
