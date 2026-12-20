"use client";

import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";

import {
  DashboardEmpty,
  DashboardError,
  TableSkeleton,
} from "@/components/dashboard/dashboard-data-states";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CROP_CATEGORIES, PHOTO } from "@/constants/app";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { ApiRequestError, apiRequest } from "@/services/api";
import { dashboardApi } from "@/services/dashboard";
import type { Crop } from "@/types/api";

type FormState = {
  name: string;
  category: string;
  image: string;
  season: string;
  isActive: boolean;
};

const emptyForm: FormState = { name: "", category: "Fruit", image: "", season: "", isActive: true };

export function AdminCropsPanel() {
  const { data, loading, error, refresh } = useDashboardData(() => apiRequest<Crop[]>("/crops"), []);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<Crop | null>(null);

  const submit = async () => {
    if (!form.name.trim()) { toast.error("Crop name is required"); return; }
    setSaving(true);
    try {
      const body: Record<string, unknown> = {
        name: form.name.trim(),
        category: form.category,
        season: form.season || undefined,
        isActive: form.isActive,
        ...(form.image ? { image: form.image } : {}),
      };
      if (editing) await dashboardApi.updateCrop(editing, body);
      else await dashboardApi.createCrop(body);
      toast.success(editing ? "Crop updated" : "Crop added");
      setForm(emptyForm);
      setEditing(null);
      refresh();
    } catch (cause) {
      toast.error(cause instanceof ApiRequestError ? cause.message : "Could not save crop");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      await dashboardApi.deleteCrop(deleting._id);
      toast.success("Crop deleted");
      setDeleting(null);
      refresh();
    } catch (cause) {
      toast.error(cause instanceof ApiRequestError ? cause.message : "Could not delete crop");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (crop: Crop) => {
    setEditing(crop._id);
    setForm({
      name: crop.name,
      category: crop.category,
      image: crop.image ?? "",
      season: crop.season ?? "",
      isActive: crop.isActive,
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
      <Card>
        <CardContent className="space-y-4 pt-6">
          <h2 className="type-h3">{editing ? "Edit crop" : "Add crop"}</h2>
          <div className="space-y-2">
            <Label htmlFor="crop-name">Name</Label>
            <Input id="crop-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Himsagar Mango" />
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={form.category} onValueChange={(value) => setForm({ ...form, category: value })}>
              <SelectTrigger aria-label="Crop category"><SelectValue /></SelectTrigger>
              <SelectContent>
                {CROP_CATEGORIES.map((category) => <SelectItem key={category} value={category}>{category}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="crop-image">Image URL</Label>
            <Input id="crop-image" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://…" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="crop-season">Season</Label>
            <Input id="crop-season" value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })} placeholder="May to July" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="size-4 accent-primary" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            Active
          </label>
          <div className="flex gap-2">
            <Button onClick={() => void submit()} loading={saving}>{editing ? "Save" : "Add crop"}</Button>
            {editing ? <Button variant="outline" onClick={() => { setEditing(null); setForm(emptyForm); }}>Cancel</Button> : null}
          </div>
        </CardContent>
      </Card>

      <div>
        {loading ? <TableSkeleton /> : error ? <DashboardError message={error} onRetry={refresh} /> : !data?.length ? (
          <DashboardEmpty title="No crops yet" description="Add the first crop to the catalogue." />
        ) : (
          <div className="overflow-hidden rounded-xl border bg-card card-shadow">
            <table className="w-full text-sm">
              <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr><th className="p-3 text-left">Crop</th><th className="p-3 text-left">Category</th><th className="p-3 text-left">Season</th><th className="p-3 text-left">Status</th><th className="p-3 text-right">Actions</th></tr>
              </thead>
              <tbody>
                {data.map((crop) => (
                  <tr key={crop._id} className="border-t">
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="relative size-10 overflow-hidden rounded bg-secondary">
                          <Image src={crop.image || PHOTO.about} alt={crop.name} fill sizes="40px" className="object-cover" />
                        </div>
                        <span className="font-medium">{crop.name}</span>
                      </div>
                    </td>
                    <td className="p-3 text-muted-foreground">{crop.category}</td>
                    <td className="p-3 text-muted-foreground">{crop.season ?? "—"}</td>
                    <td className="p-3"><Badge variant={crop.isActive ? "success" : "secondary"}>{crop.isActive ? "Active" : "Inactive"}</Badge></td>
                    <td className="p-3 text-right">
                      <div className="flex flex-wrap justify-end gap-1">
                        <Button variant="outline" size="sm" onClick={() => startEdit(crop)}>Edit</Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => void (async () => {
                            try { await dashboardApi.updateCrop(crop._id, { isActive: !crop.isActive }); toast.success("Crop status updated"); refresh(); }
                            catch (cause) { toast.error(cause instanceof ApiRequestError ? cause.message : "Could not update crop"); }
                          })()}
                        >
                          {crop.isActive ? "Deactivate" : "Activate"}
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleting(crop)}>Delete</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => { if (!open) setDeleting(null); }}
        title="Delete this crop?"
        description="Crops referenced by batches cannot be deleted."
        confirmLabel="Delete crop"
        destructive
        loading={saving}
        onConfirm={remove}
      />
    </div>
  );
}
