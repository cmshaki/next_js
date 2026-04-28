"use server";

import { deleteTokens } from "@/lib/auth";
import { NextResponse } from "next/server";

export const POST = async () => {
  await deleteTokens();
  return NextResponse.json({}, { status: 200 });
};
