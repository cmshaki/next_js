"use server";

import { getRefreshToken, getUser } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (request: NextRequest) => {
  const refresh = await getRefreshToken();
  const username = await getUser();
  if (refresh) {
    return NextResponse.json({ loggedIn: true, username }, { status: 200 });
  }
  return NextResponse.json({ loggedIn: false }, { status: 200 });
};
