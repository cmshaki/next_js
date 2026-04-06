"use client";

import { useRouter } from "next/navigation";

const LOGOUT_URL = "/api/logout/";

const Page = () => {
  const router = useRouter();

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
      router.replace("/login");
    }
  };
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
};

export default Page;
