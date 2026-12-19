import { NextRequest, NextResponse } from "next/server";

function redirectToLogin(request: NextRequest) {
  const loginUrl = new URL("/login", request.url);
  const returnPath = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  loginUrl.searchParams.set("callbackUrl", returnPath);
  return NextResponse.redirect(loginUrl);
}

export async function proxy(request: NextRequest) {
  const cookieHeader = request.headers.get("cookie") || "";

  if (!cookieHeader) {
    return redirectToLogin(request);
  }

  try {
    const res = await fetch(new URL("/api/auth/get-session", request.url), {
      headers: { cookie: cookieHeader },
      cache: "no-store",
    });

    if (!res.ok) {
      console.error("proxy session check failed with status:", res.status);
      return redirectToLogin(request);
    }

    const session = await res.json();

    if (!session?.user) {
      return redirectToLogin(request);
    }

    return NextResponse.next();
  } catch (err) {
    console.error("proxy session check error:", err);
    return redirectToLogin(request);
  }
}

export const config = {
  matcher: ["/dashboard/:path*", "/dashboard", "/profile"],
};
