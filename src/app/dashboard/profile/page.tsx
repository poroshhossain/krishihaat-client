import { ProfileForm } from "@/components/profile/profile-form";
import { PageHeader } from "@/components/shared/page-header";
import { requireRole } from "@/lib/dashboard-access";

export const metadata = { title: "My profile" };
export const instant = false;

export default async function ProfilePage() {
  await requireRole(["user", "operator", "admin"]);

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="My account"
        title="Profile"
        description="Keep your contact details and farm information up to date. Your email and role are managed by KrishiHaat."
      />
      <div className="rounded-2xl border bg-card p-6 card-shadow sm:p-8">
        <ProfileForm />
      </div>
    </section>
  );
}
