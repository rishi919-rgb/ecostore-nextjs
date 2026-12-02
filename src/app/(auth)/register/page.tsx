import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import RegisterFormClient from "@/components/auth/RegisterFormClient";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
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

  return <RegisterFormClient callbackUrl={callbackUrl} />;
}
