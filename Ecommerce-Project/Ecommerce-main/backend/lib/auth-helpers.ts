import { redirect } from "next/navigation";
import { getAuthSession } from "@/backend/auth";
import type { UserRole } from "@/types";

export interface SessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: UserRole;
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return null;
  }
  return session.user;
}

export async function requireUser(callbackUrl: string = "/"): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return user;
}

export async function requireAdmin(
  callbackUrl: string = "/admin"
): Promise<{ user: SessionUser; isAdmin: true } | { user: SessionUser; isAdmin: false }> {
  const user = await requireUser(callbackUrl);
  if (user.role !== "ADMIN") {
    return { user, isAdmin: false };
  }
  return { user, isAdmin: true };
}
