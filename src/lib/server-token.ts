import { headers } from "next/headers";

export async function getServerToken(): Promise<string> {
  const reqHeaders = await headers();
  const host = reqHeaders.get("x-forwarded-host") || reqHeaders.get("host");
  const proto = reqHeaders.get("x-forwarded-proto") || "http";
  const cookie = reqHeaders.get("cookie") || "";

  const origin =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.BETTER_AUTH_URL ||
    (host ? `${proto}://${host}` : "http://localhost:3000");

  const res = await fetch(`${origin}/api/auth/token`, {
    headers: cookie ? { cookie } : {},
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Unauthorized: Please sign in again.");
  }

  const data = (await res.json().catch(() => null)) as {
    token?: string;
  } | null;

  if (!data?.token) {
    throw new Error("Unauthorized: Could not retrieve session token.");
  }

  return data.token;
}
