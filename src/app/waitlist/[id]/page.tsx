"use client";
import fetcher from "@/lib/fetcher";
import useSWR from "swr";

export default function Page({ params }) {
  const lookupId = params ? params.id : 0;
  const { data, error, isLoading } = useSWR(
    `/api/waitlists/${lookupId}`,
    fetcher,
  );
  console.log(data, isLoading, error);
  return <div>{params?.id}</div>;
}
