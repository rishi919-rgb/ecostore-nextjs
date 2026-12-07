import { requireUser } from "@/lib/auth-helpers";
import CheckoutFormClient from "@/components/orders/CheckoutFormClient";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");

  return <CheckoutFormClient defaultName={user.name || ""} />;
}
