import { NextRequest, NextResponse } from "next/server";
import ApiProxy from "./app/api/proxy";
import { access } from "fs";
import { deleteTokens, setAccessToken, setRefreshToken } from "./lib/auth";

const IS_VERIFIED = "is-verified";
const AUTH_ACCESS_TOKEN = "auth-access-token";
const AUTH_USERNAME = "auth-username";
const AUTH_REFRESH_TOKEN = "auth-refresh-token";
const VERIFY_TOKEN_URL = `${process.env.NODE_ENV == "development" ? "http://localhost:3000" : "https://home.com"}/api/tokens/verify`;
const REFRESH_TOKEN_URL = `${process.env.NODE_ENV == "development" ? "http://localhost:3000" : "https://home.com"}/api/tokens/refresh`;

const REDIRECT_TO_DASHBOARD = "/dashboard";
const REDIRECT_TO_LOGIN = "/login";

const setCookie = (
  response: NextResponse,
  name: string,
  value: string,
): NextResponse => {
  response.cookies.set(name, value, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
  });
  return response;
};

const redirectToLogin = (
  request: NextRequest,
  refreshCookies: boolean = false,
): NextResponse => {
  let response;
  const path = request.nextUrl.pathname;
  const isVerified = request.cookies.get(IS_VERIFIED);
  if (path.match("/((dashboard|logout|waitlist).*)")) {
    const responsePath =
      !path.includes("/logout") && !path.includes("/login")
        ? "?next=" + path
        : "";
    response = NextResponse.redirect(
      new URL(`${REDIRECT_TO_LOGIN}${responsePath}`, request.url),
    );
  } else {
    response = NextResponse.next();
  }
  if (refreshCookies) {
    deleteTokens();
  }
  if (isVerified) {
    return setCookie(response, IS_VERIFIED, "");
  }
  return response;
};

const redirectToDashOrNextUrl = (
  request: NextRequest,
  refreshCookies: boolean = false,
  access?: string,
  refresh?: string,
  user?: string,
): NextResponse => {
  let response;
  const path = request.nextUrl.pathname;
  const isVerified = request.cookies.get(IS_VERIFIED);
  if (path.match("/((dashboard|logout|waitlist).*)")) {
    response = NextResponse.next();
  } else {
    const nextUrl = request.nextUrl.searchParams.get("next");
    response = NextResponse.redirect(
      new URL(nextUrl || REDIRECT_TO_DASHBOARD, request.url),
    );
  }
  if (isVerified) {
    return setCookie(response, IS_VERIFIED, "");
  }
  if (refreshCookies) {
    setAccessToken(access);
    setRefreshToken(refresh);
  }
  return response;
};

export const proxy = async (request: NextRequest) => {
  const accessToken = request.cookies.get(AUTH_ACCESS_TOKEN)?.value;
  const refreshToken = request.cookies.get(AUTH_REFRESH_TOKEN)?.value;
  const isVerified = request.cookies.get(IS_VERIFIED)?.value;
  const user = request.cookies.get(AUTH_USERNAME)?.value;

  if (accessToken || refreshToken) {
    const { status } = await ApiProxy.post(
      VERIFY_TOKEN_URL,
      { token: accessToken },
      false,
    );
    if (status == 200) {
      return redirectToDashOrNextUrl(request);
    } else {
      const { data, status } = await ApiProxy.post(
        REFRESH_TOKEN_URL,
        { refresh: refreshToken },
        false,
      );
      if (status == 200) {
        const { refresh, access } = data;
        return redirectToDashOrNextUrl(request, true, access, refresh, user);
      } else {
        return redirectToLogin(request, false, "", "", "");
      }
    }
  }
  if (refreshToken && isVerified) {
    return redirectToDashOrNextUrl(request);
  }
  return redirectToLogin(request);
};

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|.*\\.png$|.*\\.webp$|.*\\.jpg$|.*\\.jpeg$|.*\\.ico$|.*\\.svg$).*)",
  ],
};
