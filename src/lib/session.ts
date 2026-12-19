import { cache } from "react";
import { headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { auth } from "@/lib/auth";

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

const toIsoString = (value: Date | string): string =>
  value instanceof Date ? value.toISOString() : String(value);

export const getServerSession = cache(
  async (): Promise<ServerSession | null> => {
    const headerStore = await headers();
    const cookie = headerStore.get("cookie") || "";

    if (!cookie) {
      return null;
    }

    try {
      const data = await auth.api.getSession({
        headers: headerStore,
      });

      if (!data?.user || !data?.session) {
        return null;
      }

      return {
        session: {
          id: data.session.id,
          userId: data.session.userId,
          token: data.session.token,
          expiresAt: toIsoString(data.session.expiresAt),
          createdAt: toIsoString(data.session.createdAt),
          updatedAt: toIsoString(data.session.updatedAt),
          ipAddress: data.session.ipAddress ?? null,
          userAgent: data.session.userAgent ?? null,
        },
        user: {
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          emailVerified: data.user.emailVerified,
          image: data.user.image ?? null,
          role: (data.user as { role?: string }).role,
          createdAt: toIsoString(data.user.createdAt),
          updatedAt: toIsoString(data.user.updatedAt),
        },
      };
    } catch (err) {
      unstable_rethrow(err);
      console.error("getServerSession error:", err);
      return null;
    }
  }
);
