"use server";

import { DJANGO_API_ENDPOINT } from "@/config/defaults";
import { NextRequest, NextResponse } from "next/server";
import ApiProxy from "../../proxy";
import { getAccessToken, getRefreshToken } from "@/lib/auth";

const DJANGO_API_VERIFY_URL = `${DJANGO_API_ENDPOINT}/token/verify`;
export const POST = async (request: NextRequest): Promise<NextResponse> => {
  // const token = await getRefreshToken();
  const { token } = await request.json();
  if (!token) {
    return NextResponse.json({ loggedIn: false }, { status: 401 });
  }
  const { data, status } = await ApiProxy.post(
    DJANGO_API_VERIFY_URL,
    { token },
    false,
  );
  if (status == 200) {
    return NextResponse.json({}, { status });
  }
  return NextResponse.json(data, { status });
};
