"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { money } from "@/lib/utils";
import { AuthGuard } from "@/components/auth-guard";
import { useAuth } from "@/store/auth";
import type { Listing, User } from "@/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

type Tab = "users" | "listings";

function AdminConsole() {
  const currentUser = useAuth((state) => state.user);
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("users");

  const users = useQuery({ queryKey: ["admin", "users"], queryFn: () => api<User[]>("/admin/users") });
  const listings = useQuery({ queryKey: ["admin", "listings"], queryFn: () => api<Listing[]>("/admin/listings") });

  const changeUserStatus = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => api<User>(`/admin/users/${id}/status`, { method: "PATCH", data: { isActive } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] })
  });

  const changeListingStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api<Listing>(`/admin/listings/${id}/status`, { method: "PATCH", data: { status } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "listings"] });
      toast.success("Listing status updated");
    }
  });

  return (
    <main className="mx-auto max-w-7xl px-5 py-12">
      <p className="font-semibold text-emerald-700">Administration</p>
      <h1 className="mt-1 text-4xl font-black">Moderation console</h1>
      <div className="mt-7 flex gap-2">
        <Button variant={tab === "users" ? "default" : "outline"} onClick={() => setTab("users")}>Users</Button>
        <Button variant={tab === "listings" ? "default" : "outline"} onClick={() => setTab("listings")}>Listings</Button>
      </div>

      {tab === "users" && (
        <div className="mt-6 space-y-3">
          {users.data?.map((user) => (
            <Card key={user._id} className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h2 className="font-bold">{user.name}</h2>
                <p className="text-sm text-slate-500">{user.email} · {user.role}</p>
                <Badge className="mt-2" variant={user.isActive ? "success" : "danger"}>{user.isActive ? "Active" : "Disabled"}</Badge>
              </div>
              <Button size="sm" variant={user.isActive ? "danger" : "default"} disabled={user._id === currentUser?._id || changeUserStatus.isPending} onClick={() => changeUserStatus.mutate({ id: user._id, isActive: !user.isActive })}>
                {user.isActive ? "Disable" : "Enable"}
              </Button>
            </Card>
          ))}
        </div>
      )}

      {tab === "listings" && (
        <div className="mt-6 space-y-3">
          {listings.data?.map((listing) => (
            <Card key={listing._id} className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h2 className="font-bold">{listing.title}</h2>
                <p className="text-sm text-slate-500">{listing.location.area}, {listing.location.city} · {money(listing.rent)}</p>
              </div>
              <Select value={listing.status} onValueChange={(status) => changeListingStatus.mutate({ id: listing._id, status })} disabled={changeListingStatus.isPending}>
                <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["draft", "active", "paused", "rented", "rejected"].map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}
                </SelectContent>
              </Select>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}

export default function AdminPage() {
  return <AuthGuard roles={["admin"]}><AdminConsole /></AuthGuard>;
}
