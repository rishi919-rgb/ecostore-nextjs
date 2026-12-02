import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import LoginFormClient from "@/components/auth/LoginFormClient";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const user = await getCurrentUser();
  const sp = await searchParams;
  const callbackUrl = sp.callbackUrl || "/";

  if (user) {
    redirect(callbackUrl);
  }

  return <LoginFormClient callbackUrl={callbackUrl} />;
}
