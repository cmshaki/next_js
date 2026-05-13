import {
  COOKIE_AUTH_ACCESS_TOKEN,
  COOKIE_AUTH_REFRESH_TOKEN,
  COOKIE_AUTH_USERNAME,
} from "@/config/defaults";
import { ResponseCookies } from "next/dist/compiled/@edge-runtime/cookies";
import { cookies } from "next/headers";

const TOKEN_AGE = 60 * 60 - 120;

export const getAccessToken = async (): Promise<string | undefined> => {
  // api request
  const cookieStore = await cookies();
  const myAuthToken = cookieStore.get(COOKIE_AUTH_ACCESS_TOKEN);
  return myAuthToken?.value;
};

export const getRefreshToken = async (): Promise<string | undefined> => {
  // api request
  const cookieStore = await cookies();
  const myAuthToken = cookieStore.get(COOKIE_AUTH_REFRESH_TOKEN);
  return myAuthToken?.value;
};

export const getUser = async (): Promise<string | undefined> => {
  // api request
  const cookieStore = await cookies();
  const user = cookieStore.get(COOKIE_AUTH_USERNAME);
  return user?.value;
};

export const setAccessToken = async (
  authAccessToken: string,
): Promise<ResponseCookies> => {
  // login
  const cookieStore = await cookies();
  return cookieStore.set({
    name: COOKIE_AUTH_ACCESS_TOKEN,
    value: authAccessToken,
    httpOnly: true, // limit client side js
    sameSite: "strict",
    secure: process.env.NODE_ENV == "production",
    maxAge: TOKEN_AGE,
  });
};

export const setRefreshToken = async (
  authRefreshToken: string,
): Promise<ResponseCookies> => {
  // login
  const cookieStore = await cookies();
  return cookieStore.set({
    name: COOKIE_AUTH_REFRESH_TOKEN,
    value: authRefreshToken,
    httpOnly: true, // limit client side js
    sameSite: "strict",
    secure: process.env.NODE_ENV !== "development",
    maxAge: TOKEN_AGE * 24 * 30,
  });
};

export const setUser = async (username: string): Promise<ResponseCookies> => {
  // login
  const cookieStore = await cookies();
  return cookieStore.set({
    name: COOKIE_AUTH_USERNAME,
    value: username,
    httpOnly: true, // limit client side js
    sameSite: "strict",
    secure: process.env.NODE_ENV !== "development",
    maxAge: TOKEN_AGE * 24 * 30,
  });
};

export const deleteTokens = async (): Promise<undefined> => {
  // logout
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_AUTH_ACCESS_TOKEN);
  cookieStore.delete(COOKIE_AUTH_REFRESH_TOKEN);
  cookieStore.delete(COOKIE_AUTH_USERNAME);
};
