"use client";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { useEffect } from "react";
import useSWR, { mutate } from "swr";
import { useAuth } from "./providers/authProvider";
import { useRouter } from "next/navigation";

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
const WAITLISTS_API_URL = "/api/waitlist";
const VERIFY_ACCESS_TOKEN_URL = "/api/tokens/verify";

export const WaitlistTable = () => {
  const router = useRouter();
  const { data, error, isLoading } = useSWR(WAITLISTS_API_URL, fetcher);
  const auth = useAuth();
  useEffect(() => {
    if (data === undefined) {
      mutate(VERIFY_ACCESS_TOKEN_URL);
    }
  }, [data]);

  if (error) return <div>failed to load</div>;
  if (isLoading) return <div>loading...</div>;

  return (
    <Table>
      <TableCaption></TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>ID</TableHead>
          <TableHead>Email</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map(({ id, email }) => (
          <TableRow
            key={`trw-${id}`}
            className="hover:cursor-pointer"
            onClick={(e) => router.push(`/waitlist/${id}`)}
          >
            <TableCell>{id}</TableCell>
            <TableCell>{email}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
