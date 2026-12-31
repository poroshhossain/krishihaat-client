import Link from "next/link";
import { redirect } from "next/navigation";

import { RegisterForm } from "@/components/forms/register-form";
import { dashboardHome } from "@/lib/navigation";
import { getServerSession } from "@/lib/server-auth";

export const instant = false;

export default async function RegisterPage() {
  const user = await getServerSession();
  if (user) redirect(dashboardHome(user.role));

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold">Create your account</h1>
        <p className="text-sm text-muted-foreground">
          Buyers pre-order harvests; verified farmers publish them.
        </p>
      </div>
      <RegisterForm />
      <p className="text-center text-sm text-muted-foreground">
        Already registered?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
