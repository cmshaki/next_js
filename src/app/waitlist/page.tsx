"use client";
import Navbar from "@/components/navbar";
import { useAuth } from "@/components/providers/authProvider";
import { WaitlistForm } from "@/components/waitlist-form";
import { WaitlistTable } from "@/components/waitlist-table";
import { useEffect, useState } from "react";
import useSWR from "swr";

const USER_URL = "/api/user";

const fetcher = async (url) => {
  const res = await fetch(url);
  return await res.json();
};

const Page = () => {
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
    if (hydrated === 2 && !data?.loggedIn) {
      auth.redirectToLogin();
    } else {
      setHydrated(hydrated + 1);
    }
  }, [data]);
  if (hydrated == 2) {
    return (
      <>
        <Navbar />
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black w-full">
          <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
            <WaitlistForm />
            <div className="justify-center w-full">
              <WaitlistTable />
            </div>
          </main>
        </div>
      </>
    );
  }
};

export default Page;
