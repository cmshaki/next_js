"use client";
import useSWR from "swr";
import { useEffect } from "react";
import { useAuth } from "@/components/providers/authProvider";
import { WaitlistForm } from "@/components/waitlist-form";

const fetcher = async (url: string) => {
  const res = await fetch(url);
  // If the status code is not in the range 200-299,
  // we still try to parse and throw it.
  if (!res.ok) {
    const error = new Error("An error occurred while fetching the data.");
    // Attach extra info to the error object.
    error.info = await res.json();
    error.status = res.status;
    throw error;
  }
  return res.json();
};
const WAITLISTS_API_URL = "api/waitlists/";

export default function Page() {
  // GET REQUESTS
  const { data, error, isLoading } = useSWR(WAITLISTS_API_URL, fetcher);
  const auth = useAuth();

  useEffect(() => {
    if (error?.status === 401) {
      // Redirect to login page
      auth.loginRequiredRedirect();
    }
  }, [auth, error]);
  if (error) return <div>failed to load</div>;
  if (isLoading) return <div>loading...</div>;
  // const [data, setData] = useState({})

  // async function getDjangoAPIData() {
  //   const response = await fetch("http://localhost:8001/api/hello");
  //   const responseData = await response.json()
  //   setData(responseData)
  // }

  // async function handleClick() {
  //   await getDjangoAPIData()
  // }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black w-full">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <WaitlistForm />
        <div>{JSON.stringify(data)}</div>
      </main>
    </div>
  );
}
