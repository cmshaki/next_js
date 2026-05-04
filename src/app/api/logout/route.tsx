"use server";

import { deleteTokens } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (request: NextRequest) => {
  await deleteTokens();
  return NextResponse.json({}, { status: 200 });
};
