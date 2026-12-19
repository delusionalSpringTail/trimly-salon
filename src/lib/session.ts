import { cache } from "react";
import { headers } from "next/headers";

export interface ServerSession {
  session: {
    id: string;
    userId: string;
    token: string;
    expiresAt: string;
    createdAt: string;
    updatedAt: string;
    ipAddress?: string | null;
    userAgent?: string | null;
  };
  user: {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    image?: string | null;
    role?: "admin" | "user" | "staff" | string;
    createdAt: string;
    updatedAt: string;
  };
}

export const getServerSession = cache(
  async (): Promise<ServerSession | null> => {
    const headerStore = await headers();
    const cookie = headerStore.get("cookie") || "";

    if (!cookie) {
      return null;
    }

    const host =
      headerStore.get("x-forwarded-host") || headerStore.get("host");
    const proto =
      headerStore.get("x-forwarded-proto") ||
      (host?.startsWith("localhost") || host?.startsWith("127.0.0.1")
        ? "http"
        : "https");

    const baseUrl = host
      ? `${proto}://${host}`
      : process.env.BETTER_AUTH_URL || "http://localhost:3000";

    try {
      const res = await fetch(`${baseUrl}/api/auth/get-session`, {
        headers: { cookie },
        cache: "no-store",
      });

      if (!res.ok) {
        console.error("getServerSession failed with status:", res.status);
        return null;
      }

      const data = await res.json();
      if (!data?.user) {
        return null;
      }

      return data as ServerSession;
    } catch (err) {
      console.error("getServerSession error:", err);
      return null;
    }
  }
);
