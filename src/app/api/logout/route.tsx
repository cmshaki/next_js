"use server";

import { deleteTokens } from "@/app/lib/auth";
import { NextResponse } from "next/server";

export const POST = async () => {
  deleteTokens();
  return NextResponse.json({}, { status: 200 });
};
