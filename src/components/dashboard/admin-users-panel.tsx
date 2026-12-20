"use client";

import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";

import {
  DashboardEmpty,
  DashboardError,
  TableSkeleton,
} from "@/components/dashboard/dashboard-data-states";
import { Pagination } from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PHOTO } from "@/constants/app";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { formatDate } from "@/lib/format";
import { ApiRequestError } from "@/services/api";
import { dashboardApi, type SafeUserRow } from "@/services/dashboard";

const roles = [
  { value: "", label: "All roles" },
  { value: "user", label: "Buyers" },
  { value: "operator", label: "Operators" },
  { value: "admin", label: "Admins" },
];

export function AdminUsersPanel() {
  const [role, setRole] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState<string | null>(null);
  const { data, loading, error, refresh } = useDashboardData(
    () => dashboardApi.getAdminUsers({ page, limit: 9, role: role || undefined, search: search || undefined }),
    [role, search, page],
  );

  const verify = async (user: SafeUserRow, isVerified: boolean) => {
    setBusy(user.id);
    try {
      await dashboardApi.verifyUser(user.id, isVerified);
      toast.success(isVerified ? "Operator verified" : "Operator unverified");
      refresh();
    } catch (cause) {
      toast.error(cause instanceof ApiRequestError ? cause.message : "Could not update verification");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {roles.map((item) => (
            <Button key={item.value} type="button" size="sm" variant={role === item.value ? "default" : "outline"} onClick={() => { setRole(item.value); setPage(1); }}>
              {item.label}
            </Button>
          ))}
        </div>
        <Input
          className="sm:ml-auto sm:max-w-xs"
          placeholder="Search name, email or district"
          value={search}
          onChange={(event) => { setSearch(event.target.value); setPage(1); }}
          aria-label="Search users"
        />
      </div>

      {loading ? <TableSkeleton /> : error ? <DashboardError message={error} onRetry={refresh} /> : !data?.rows.length ? (
        <DashboardEmpty title="No users found" description="Try a different role or search term." />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border bg-card card-shadow md:block">
            <table className="w-full text-sm">
              <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="p-3 text-left">User</th><th className="p-3 text-left">Role</th>
                  <th className="p-3 text-left">District</th><th className="p-3 text-left">Registered</th>
                  <th className="p-3 text-left">Verification</th><th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((user) => (
                  <tr key={user.id} className="border-t">
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="relative size-9 overflow-hidden rounded-full bg-secondary">
                          <Image src={user.image || PHOTO.farmers} alt={user.name} fill sizes="36px" className="object-cover" />
                        </div>
                        <div className="min-w-0"><p className="truncate font-medium">{user.name}</p><p className="truncate text-xs text-muted-foreground">{user.email}</p></div>
                      </div>
                    </td>
                    <td className="p-3"><Badge variant="soft" className="capitalize">{user.role}</Badge></td>
                    <td className="p-3 text-muted-foreground">{user.district ?? "—"}</td>
                    <td className="p-3 text-muted-foreground">{formatDate(user.createdAt)}</td>
                    <td className="p-3">
                      {user.role === "operator"
                        ? <Badge variant={user.isVerified ? "success" : "warning"}>{user.isVerified ? "Verified" : "Pending"}</Badge>
                        : <span className="text-muted-foreground">—</span>}
                    </td>
                    <td className="p-3 text-right">
                      {user.role === "operator" ? (
                        <Button
                          size="sm"
                          variant={user.isVerified ? "outline" : "default"}
                          loading={busy === user.id}
                          onClick={() => void verify(user, !user.isVerified)}
                        >
                          {user.isVerified ? "Unverify" : "Verify"}
                        </Button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {data.rows.map((user) => (
              <div key={user.id} className="space-y-3 rounded-xl border bg-card p-4 card-shadow">
                <div className="flex items-center gap-3">
                  <div className="relative size-10 overflow-hidden rounded-full bg-secondary">
                    <Image src={user.image || PHOTO.farmers} alt={user.name} fill sizes="40px" className="object-cover" />
                  </div>
                  <div className="min-w-0"><p className="truncate font-medium">{user.name}</p><p className="truncate text-xs text-muted-foreground">{user.email}</p></div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="soft" className="capitalize">{user.role}</Badge>
                  {user.role === "operator" ? <Badge variant={user.isVerified ? "success" : "warning"}>{user.isVerified ? "Verified" : "Pending"}</Badge> : null}
                </div>
                <p className="text-xs text-muted-foreground">{user.district ?? "No district"} · Joined {formatDate(user.createdAt)}</p>
                {user.role === "operator" ? (
                  <Button size="sm" variant={user.isVerified ? "outline" : "default"} loading={busy === user.id} onClick={() => void verify(user, !user.isVerified)}>
                    {user.isVerified ? "Unverify" : "Verify operator"}
                  </Button>
                ) : null}
              </div>
            ))}
          </div>
          <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
