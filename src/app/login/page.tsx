"use client";

import { LoginForm } from "@/components/login-form";
import Navbar from "@/components/navbar";
import { useAuth } from "@/components/providers/authProvider";
import { GalleryVerticalEndIcon } from "lucide-react";
import { useEffect, useState } from "react";
import useSWR from "swr";

const USER_URL = "/api/user";

const fetcher = async (url) => {
  const res = await fetch(url);
  return await res.json();
};

export default function Page() {
  const [hydrated, setHydrated] = useState(0);
  const auth = useAuth();

  const { data, mutate } = useSWR(USER_URL, fetcher, {
    revalidateOnMount: false,
    revalidateOnFocus: false,
  });

  useEffect(() => {
    if (data?.loggedIn === undefined) {
      mutate();
    }
    setHydrated(1);
  }, []);

  useEffect(() => {
    if (hydrated == 1 && data?.loggedIn) {
      auth.redirectDashboard();
    } else if (hydrated == 1) {
      setHydrated(2);
    }
  }, [hydrated, data]);

  if (hydrated === 2) {
    return (
      <>
        <Navbar />
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
          <div className="flex w-full max-w-sm flex-col gap-6">
            <a
              href="#"
              className="flex items-center gap-2 self-center font-medium"
            >
              <div className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <GalleryVerticalEndIcon className="size-4" />
              </div>
              Acme Inc.
            </a>
            <LoginForm />
          </div>
        </div>
      </>
    );
  }
}
