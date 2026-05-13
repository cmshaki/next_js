"use server";
import { NextResponse } from "next/server";
import ApiProxy from "../../../lib/proxy";
import { DJANGO_API_ENDPOINT } from "@/config/defaults";

const DJANGO_API_WAITLISTS_URL = `${DJANGO_API_ENDPOINT}/api/hello`;
export const GET = async (request: Request) => {
  const data = { apiEndpoint: DJANGO_API_ENDPOINT };

  const { data, status } = await ApiProxy.get(DJANGO_API_WAITLISTS_URL, true);
  return NextResponse.json(data, { status });
};
