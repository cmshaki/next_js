import { DJANGO_API_ENDPOINT } from "@/config/defaults";
import { setAccessToken, setRefreshToken, setUser } from "@/lib/auth";
import { NextResponse } from "next/server";

const DJANGO_API_LOGIN_URL = `${DJANGO_API_ENDPOINT}/token/pair`;
export const POST = async (request: Request): Promise<NextResponse> => {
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
    const { username, access, refresh } = data;
    await setAccessToken(access);
    await setRefreshToken(refresh);
    await setUser(username);
    return NextResponse.json({ loggedIn: true, username }, { status: 200 });
  }
  return NextResponse.json({ loggedIn: false, ...data }, { status: 400 });
};
