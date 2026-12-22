import { redirect } from "next/navigation";

export const metadata = { title: "Transactions" };

/** Legacy alias kept so bookmarked links land on the real transactions table. */
export default function AdminPaymentsPage() {
  redirect("/dashboard/admin/transactions");
}
