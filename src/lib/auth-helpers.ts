import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { UserRole } from "@/types";

export type SessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: UserRole;
};

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    role: session.user.role || "USER",
  };
}

export async function requireUser(callbackUrl = "/"): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return user;
}

export async function requireAdmin(
  callbackUrl = "/admin"
): Promise<{ user: SessionUser; isAdmin: boolean }> {
  const user = await requireUser(callbackUrl);
  return {
    user,
    isAdmin: user.role === "ADMIN",
  };
}

export async function getApiUser(): Promise<SessionUser | null> {
  return getCurrentUser();
}

export async function getApiAdmin(): Promise<{
  user: SessionUser | null;
  status: 200 | 401 | 403;
}> {
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, status: 401 };
  }
  if (user.role !== "ADMIN") {
    return { user, status: 403 };
  }
  return { user, status: 200 };
}
