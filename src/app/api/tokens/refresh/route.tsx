"use server";

import { DJANGO_API_ENDPOINT } from "@/config/defaults";
import {
  deleteTokens,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import ApiProxy from "../../../../lib/proxy";

const DJANGO_API_REFRESH_URL = `${DJANGO_API_ENDPOINT}/token/refresh`;
export const GET = async (request: NextRequest): Promise<NextResponse> => {
  const refresh = await getRefreshToken();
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
    return NextResponse.json({ loggedIn: true }, { status });
  } else if (status == 401) {
    await deleteTokens();
  }
  return NextResponse.json({ loggedIn: false, ...data }, { status });
};
