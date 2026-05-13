"use client";

import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import useSWR from "swr";

const AuthContext = createContext(null);

const LOGIN_REDIRECT_URL = "/dashboard";
const LOGOUT_REDIRECT_URL = "/";
const LOGIN_REQUIRED_URL = "/login";
const LOCAL_STORAGE_KEY = "isAuthenticated";
const VERIFY_ACCESS_TOKEN_URL = "/api/tokens/verify";
const REFRESH_TOKEN_URL = "/api/tokens/refresh";

const fetcher = async (url) => {
  let res = await fetch(url);
  if (!res.ok) {
    res = await fetch(REFRESH_TOKEN_URL);
    if (!res.ok) {
      const error = new Error("An error occurred while fetching the data.");
      error.info = await res.json();
      error.status = res.status;
      throw error;
    }
    return await res.json();
  }
  return await res.json();
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { data, error, isLoading, mutate } = useSWR(
    VERIFY_ACCESS_TOKEN_URL,
    fetcher,
    {
      revalidateOnMount: true,
      revalidateOnFocus: false,
      refreshInterval: 55 * 60 * 1000,
      revalidateOnReconnect: true,
      dedupingInterval: 1000 * 60 * 1,
    },
  );

  const login = () => {
    mutate();
    localStorage.setItem(LOCAL_STORAGE_KEY, "1");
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
    mutate();
    router.replace(LOGOUT_REDIRECT_URL);
  };
  const redirectToLogin = async () => {
    let loginWithNextUrl = LOGIN_REQUIRED_URL;
    if (pathname != "logout" && pathname != "login") {
      loginWithNextUrl = `${loginWithNextUrl}?next=${encodeURIComponent(pathname)}`;
      if (LOGIN_REQUIRED_URL === pathname) {
        loginWithNextUrl = LOGIN_REQUIRED_URL;
      }
    }
    router.replace(loginWithNextUrl);
  };
  const redirectHome = () => {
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
  };
  const redirectDashboard = () => {
    router.replace("/dashboard");
  };
  return (
    <AuthContext.Provider
      value={{
        login,
        logout,
        redirectToLogin,
        redirectHome,
        redirectDashboard,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
