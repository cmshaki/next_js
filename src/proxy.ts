import { NextRequest, NextResponse } from "next/server";
import ApiProxy from "./app/api/proxy";

const VERIFY_TOKEN_URL = `${process.env.NODE_ENV == "development" ? "http://localhost:3000" : "https://home.com"}/api/tokens/verify`;

const REDIRECT_TO_DASHBOARD = "/dashboard";
const REDIRECT_TO_LOGIN = "/login";

const setCookie = (response: NextResponse, value: string): NextResponse => {
  response.cookies.set("is-verified", value, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
  });
  return response;
};

const redirectToLogin = (request: NextRequest): NextResponse => {
  let response;
  const path = request.nextUrl.pathname;
  const isVerified = request.cookies.get("is-verified");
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
  if (isVerified) {
    return setCookie(response, "");
  }
  return response;
};

const redirectToDashOrNextUrl = (request: NextRequest): NextResponse => {
  let response;
  const path = request.nextUrl.pathname;
  if (path.match("/((dashboard|logout|waitlist).*)")) {
    response = NextResponse.next();
  } else {
    const nextUrl = request.nextUrl.searchParams.get("next");
    response = NextResponse.redirect(
      new URL(nextUrl || REDIRECT_TO_DASHBOARD, request.url),
    );
  }
  return setCookie(response, "1");
};

export const proxy = async (request: NextRequest) => {
  const token = request.cookies.get("auth-refresh-token")?.value;
  const isVerified = request.cookies.get("is-verified")?.value;

  if (token && !isVerified) {
    const { status } = await ApiProxy.post(VERIFY_TOKEN_URL, { token }, false);
    if (status == 200) {
      return redirectToDashOrNextUrl(request);
    }
    return redirectToLogin(request);
  }
  if (token && isVerified) {
    return redirectToDashOrNextUrl(request);
  }
  return redirectToLogin(request);
};

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|.*\\.png$|.*\\.webp$|.*\\.jpg$|.*\\.jpeg$|.*\\.ico$|.*\\.svg$).*)",
  ],
};
