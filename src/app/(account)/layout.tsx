import { requireUser } from "@/lib/auth-helpers";
import AccountSidebar from "@/components/orders/AccountSidebar";

export const dynamic = "force-dynamic";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser("/orders");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <AccountSidebar
            userName={user.name || "Customer"}
            userEmail={user.email || ""}
          />
        </div>
        <div className="lg:col-span-3">{children}</div>
      </div>
    </div>
  );
}
