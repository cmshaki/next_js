import { NextRequest, NextResponse } from "next/server";
import ApiProxy from "./lib/proxy";
import { COOKIE_AUTH_REFRESH_TOKEN, NEXT_BASE_URL } from "./config/defaults";
import { deleteTokens } from "./lib/auth";

const IS_VERIFIED = "is-verified";
const VERIFY_TOKEN_URL = `${NEXT_BASE_URL}/api/tokens/verify`;
const REDIRECT_TO_DASHBOARD = "/dashboard";
const REDIRECT_TO_LOGIN = "/login";

const setCookie = (
  response: NextResponse,
  name: string,
  value: string,
): NextResponse => {
  response.cookies.set(name, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV == "production",
    sameSite: "lax",
  });
  return response;
};

const redirectToLogin = (
  request: NextRequest,
  token: string | undefined,
): NextResponse => {
  let response;
  const path = request.nextUrl.pathname;
  const isVerified = request.cookies.get(IS_VERIFIED);
  if (path.match("/((dashboard|logout|waitlist).*)")) {
    const responsePath =
      !path.includes("/logout") && !path.includes("/login") && path != "/"
        ? "?next=" + path
        : "";
    response = NextResponse.redirect(
      new URL(`${REDIRECT_TO_LOGIN}${responsePath}`, request.url),
    );
  } else {
    response = NextResponse.next();
  }
  if (!token) {
    return setCookie(response, IS_VERIFIED, "");
  }
  return setCookie(response, IS_VERIFIED, "1");
};

const redirectToDashOrNextUrl = (
  request: NextRequest,
  token: string | undefined,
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
  if (!token) {
    return setCookie(response, IS_VERIFIED, "");
  }
  return setCookie(response, IS_VERIFIED, "1");
};

export const proxy = async (request: NextRequest) => {
  const token = request.cookies.get(COOKIE_AUTH_REFRESH_TOKEN)?.value;
  const isVerified = request.cookies.get(IS_VERIFIED)?.value;

  if (token && !isVerified) {
    const { status } = await ApiProxy.post(VERIFY_TOKEN_URL, { token }, false);
    if (status == 200) {
      return redirectToDashOrNextUrl(request, token);
    }
    deleteTokens();
    return redirectToLogin(request, token);
  }
  if (token && isVerified) {
    return redirectToDashOrNextUrl(request, token);
  }
  return redirectToLogin(request, token);
};

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|.*\\.png$|.*\\.webp$|.*\\.jpg$|.*\\.jpeg$|.*\\.ico$|.*\\.svg$).*)",
  ],
};
