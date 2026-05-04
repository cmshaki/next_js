import { ResponseCookies } from "next/dist/compiled/@edge-runtime/cookies";
import { cookies } from "next/headers";

const TOKEN_AGE = 60 * 60 - 120;
const ACCESS_TOKEN_NAME = "auth-access-token";
const REFRESH_TOKEN_NAME = "auth-refresh-token";
const USERNAME = "auth-username";

export const getAccessToken = async (): Promise<string | undefined> => {
  // api request
  const cookieStore = await cookies();
  const myAuthToken = cookieStore.get(ACCESS_TOKEN_NAME);
  return myAuthToken?.value;
};

export const getRefreshToken = async (): Promise<string | undefined> => {
  // api request
  const cookieStore = await cookies();
  const myAuthToken = cookieStore.get(REFRESH_TOKEN_NAME);
  return myAuthToken?.value;
};

export const getUser = async (): Promise<string | undefined> => {
  // api request
  const cookieStore = await cookies();
  const user = cookieStore.get(USERNAME);
  return user?.value;
};

export const setAccessToken = async (
  authAccessToken: string,
): Promise<ResponseCookies> => {
  // login
  const cookieStore = await cookies();
  return cookieStore.set({
    name: ACCESS_TOKEN_NAME,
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
    name: REFRESH_TOKEN_NAME,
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
    name: USERNAME,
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
  cookieStore.delete(ACCESS_TOKEN_NAME);
  cookieStore.delete(REFRESH_TOKEN_NAME);
  cookieStore.delete(USERNAME);
};
