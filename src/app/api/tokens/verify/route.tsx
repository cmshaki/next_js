"use server";

import { DJANGO_API_ENDPOINT } from "@/config/defaults";
import { NextRequest, NextResponse } from "next/server";
import ApiProxy from "../../../../lib/proxy";
import { getAccessToken } from "@/lib/auth";

const DJANGO_API_VERIFY_URL = `${DJANGO_API_ENDPOINT}/token/verify`;

const verifyToken = async (
  token: string | undefined | null,
): Promise<NextResponse> => {
  if (!token) {
    return NextResponse.json({ loggedIn: false }, { status: 401 });
  }
  const { data, status } = await ApiProxy.post(
    DJANGO_API_VERIFY_URL,
    { token },
    false,
  );
  if (status == 200) {
    return NextResponse.json({ loggedIn: true }, { status });
  }
  return NextResponse.json(data, { status });
};
export const GET = async (request: NextRequest): Promise<NextResponse> => {
  const access = await getAccessToken();
  const token = access;
  return await verifyToken(token);
};

export const POST = async (request: NextRequest): Promise<NextResponse> => {
  const { token } = await request.json();
  return await verifyToken(token);
};
