import { PermissionGuard } from "@/components/auth/permission-guard";
import { OperatorDashboardContent } from "@/components/operator/operator-dashboard-content";

export const metadata = { title: "Grower dashboard" };

export default function OperatorDashboardPage() {
  return (
    <PermissionGuard allow="operator">
      <OperatorDashboardContent />
    </PermissionGuard>
  );
}
