"use server";
import { getAccessToken } from "@/lib/auth";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

const DJANGO_API_WAITLISTS_URL = "http://localhost:8001/api/waitlists/";
export const GET = async (request: Request) => {
  const authToken = await getAccessToken();

  if (!authToken) {
    return NextResponse.json({}, { status: 401 });
  }
  const options = {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${authToken}`,
    },
  };
  const response = await fetch(DJANGO_API_WAITLISTS_URL, options);
  const result = await response.json();
  const status = response.status;
  //   if (!response.ok) {
  //     status = 401;
  //        return NextResponse.json({ ...result }, { status: 401 });
  //   }
  return NextResponse.json({ ...result }, { status });
};

export const POST = async (request: Request): Promise<NextResponse> => {
  const requestData = await request.json();
  const jsonData = JSON.stringify(requestData);
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  const authToken = await getAccessToken();
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }
  const requestOptions = {
    method: "POST",
    headers,
    body: jsonData,
  };
  const response = await fetch(DJANGO_API_WAITLISTS_URL, requestOptions);
  try {
    const data = await response.json();
  } catch (error) {
    NextResponse.json({ message: "Bad Request" }, { status: response.status });
  }
  if (response.ok) {
    return NextResponse.json({}, { status: 200 });
  }
  return NextResponse.json({}, { status: 400 });
};
