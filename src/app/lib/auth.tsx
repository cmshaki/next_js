import { ResponseCookies } from "next/dist/compiled/@edge-runtime/cookies";
import { cookies } from "next/headers";

const TOKEN_AGE = 3600;
const ACCESS_TOKEN_NAME = "auth-access-token";
const REFRESH_TOKEN_NAME = "auth-refresh-token";

export const getAccessToken = async (): Promise<string | undefined> => {
  // api request
  const myAuthToken = (await cookies()).get(ACCESS_TOKEN_NAME);
  return myAuthToken?.value;
};

export const getRefreshToken = async (): Promise<string | undefined> => {
  // api request
  const myAuthToken = (await cookies()).get(REFRESH_TOKEN_NAME);
  return myAuthToken?.value;
};

export const setAccessToken = async (
  authAccessToken: string,
): Promise<ResponseCookies> => {
  // login
  return (await cookies()).set({
    name: ACCESS_TOKEN_NAME,
    value: authAccessToken,
    httpOnly: true, // limit client side js
    sameSite: "strict",
    secure: process.env.NODE_ENV !== "development",
    maxAge: TOKEN_AGE,
  });
};

export const setRefreshToken = async (
  authRefreshToken: string,
): Promise<ResponseCookies> => {
  // login
  return (await cookies()).set({
    name: REFRESH_TOKEN_NAME,
    value: authRefreshToken,
    httpOnly: true, // limit client side js
    sameSite: "strict",
    secure: process.env.NODE_ENV !== "development",
    maxAge: TOKEN_AGE,
  });
};

export const deleteTokens = async (): Promise<undefined> => {
  // logout
  (await cookies()).delete(ACCESS_TOKEN_NAME);
  (await cookies()).delete(REFRESH_TOKEN_NAME);
};
