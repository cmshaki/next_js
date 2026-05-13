"use server";
import { NextResponse } from "next/server";
import ApiProxy from "../../../lib/proxy";
import { DJANGO_API_ENDPOINT } from "@/config/defaults";

const DJANGO_API_WAITLIST_URL = `${DJANGO_API_ENDPOINT}/waitlist/`;
export const GET = async (request: Request) => {
  const { data, status } = await ApiProxy.get(DJANGO_API_WAITLIST_URL, true);
  return NextResponse.json(data, { status });
};

export const POST = async (request: Request): Promise<NextResponse> => {
  const requestData = await request.json();
  const { data, status } = await ApiProxy.post(
    DJANGO_API_WAITLIST_URL,
    requestData,
    true,
  );
  return NextResponse.json(data, { status });
};
