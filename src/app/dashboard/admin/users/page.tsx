import { AdminUsersPanel } from "@/components/dashboard/admin-users-panel";
import { PageHeader } from "@/components/shared/page-header";

export const metadata = { title: "Manage users" };

export default function AdminUsersPage() {
  return (
    <section className="space-y-6">
      <PageHeader eyebrow="Admin workspace" title="Manage Users" description="Search accounts and review operator verification." />
      <AdminUsersPanel />
    </section>
  );
}
