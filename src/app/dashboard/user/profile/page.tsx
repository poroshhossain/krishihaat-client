import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const metadata = { title: "Profile" };

export default function UserProfilePage() {
  return (
    <DashboardPlaceholder
      eyebrow="Buyer workspace"
      title="Profile"
      description="Manage your personal and delivery details."
    />
  );
}
