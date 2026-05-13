"use client";

import { useAuth } from "@/components/providers/authProvider";
import { useEffect, useState } from "react";
import useSWR from "swr";

const LOGOUT_URL = "/api/logout/";
const USER_URL = "/api/user";

const fetcher = async (url) => {
  const res = await fetch(url);
  return await res.json();
};

const Page = () => {
  const [hydrated, setHydrated] = useState(0);
  const auth = useAuth();

  const { data } = useSWR(USER_URL, fetcher, {
    revalidateOnMount: false,
    revalidateOnFocus: false,
  });

  useEffect(() => {
    setHydrated(1);
  }, []);

  useEffect(() => {
    if (hydrated === 2 && !data?.loggedIn) {
      auth.redirectToLogin();
    } else if (hydrated === 1) {
      setHydrated(2);
    }
  }, [hydrated, data]);

  const handleClick = async (event) => {
    event.preventDefault();
    const requestOptions = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: "",
    };
    const response = await fetch(LOGOUT_URL, requestOptions);
    if (response.ok) {
      auth.logout();
    }
  };

  if (hydrated === 2) {
    return (
      <div className="h-[95vh]">
        <div className="max-w-md mx-auto py-5">
          <h1>Are you sure you want to logout?</h1>
          <button
            className="bg-red-500 px-3 py-2 text-white hover:bg-red-300"
            onClick={handleClick}
          >
            Yes, logout
          </button>
        </div>
      </div>
    );
  }
};

export default Page;
