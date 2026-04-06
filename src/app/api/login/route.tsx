import { setAccessToken, setRefreshToken } from "@/app/lib/auth";
import { NextResponse } from "next/server";

const DJANGO_API_LOGIN_URL = "http://localhost:8001/api/token/pair";
export const POST = async (request) => {
  const requestData = await request.json();
  const jsonData = JSON.stringify(requestData);
  const requestOptions = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: jsonData,
  };
  const response = await fetch(DJANGO_API_LOGIN_URL, requestOptions);
  const data = await response.json();
  if (response.ok) {
    const { access, refresh } = data;
    setAccessToken(access);
    setRefreshToken(refresh);
    return NextResponse.json({ loggedIn: true }, { status: 200 });
  }
  return NextResponse.json({ loggedIn: false, ...data }, { status: 400 });
};
