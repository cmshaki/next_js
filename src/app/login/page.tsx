"use client";

import { useRouter } from "next/navigation";

// const LOGIN_URL = "http://localhost:8001/api/token/pair";
const LOGIN_URL = "/api/login/";

const Page = () => {
  const router = useRouter();

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    const objectFromForm = Object.fromEntries(formData);
    const jsonData = JSON.stringify(objectFromForm);
    const requestOptions = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: jsonData,
    };
    const response = await fetch(LOGIN_URL, requestOptions);
    if (response.ok) {
      router.replace("/");
    }
  };
  return (
    <div className="h-[95vh]">
      <div className="max-w-md mx-auto py-5">
        <h1>Login Here</h1>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="username"
            id="user"
            placeholder="Your Username"
            required
          />
          <input
            type="password"
            name="password"
            id="pass"
            placeholder="Your Password"
            required
          />
          <button type="submit">Login</button>
        </form>
      </div>
    </div>
  );
};

export default Page;
