"use server";
import { NextResponse } from "next/server";
import ApiProxy from "../proxy";
import { DJANGO_API_ENDPOINT } from "@/config/defaults";

const DJANGO_API_WAITLISTS_URL = `${DJANGO_API_ENDPOINT}/waitlists/`;
export const GET = async (request: Request) => {
  const { data, status } = await ApiProxy.get(DJANGO_API_WAITLISTS_URL, true);
  return NextResponse.json(data, { status });
};

export const POST = async (request: Request): Promise<NextResponse> => {
  const requestData = await request.json();
  const { data, status } = await ApiProxy.post(
    DJANGO_API_WAITLISTS_URL,
    requestData,
    true,
  );
  return NextResponse.json(data, { status });
};
