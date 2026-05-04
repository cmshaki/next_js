"use server";

import { DJANGO_API_ENDPOINT } from "@/config/defaults";
import {
  deleteTokens,
  getRefreshToken,
  getUser,
  setAccessToken,
  setRefreshToken,
} from "@/lib/auth";
import { NextResponse } from "next/server";
import ApiProxy from "../../proxy";

const DJANGO_API_REFRESH_URL = `${DJANGO_API_ENDPOINT}/token/refresh`;
export const POST = async (request: Request): Promise<NextResponse> => {
  const savedRefToken = await getRefreshToken();
  const { refresh } = await request.json();
  if (!refresh) {
    return NextResponse.json({ loggedIn: false }, { status: 400 });
  }
  const { data, status } = await ApiProxy.post(
    DJANGO_API_REFRESH_URL,
    { refresh },
    false,
  );
  if (status == 200) {
    const { access, refresh } = data;
    await setAccessToken(access);
    await setRefreshToken(refresh);
    // const username = await getUser();
    // return NextResponse.json({ loggedIn: true, username }, { status });
    return NextResponse.json(data, { status });
  }
  await deleteTokens();
  return NextResponse.json({ loggedIn: false, ...data }, { status: 400 });
};
