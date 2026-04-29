"use client";
import { WaitlistForm } from "@/components/waitlist-form";
import { WaitlistTable } from "@/components/waitlist-table";

export default function Page() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black w-full">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <WaitlistForm />
        <div className="justify-center w-full">
          <WaitlistTable />
        </div>
      </main>
    </div>
  );
}
