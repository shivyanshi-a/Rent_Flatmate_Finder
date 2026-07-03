"use client";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { AuthGuard } from "@/components/auth-guard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ListingCard } from "@/components/listing-card";
import type { Listing } from "@/types";

function MyListings() {
  const queryClient = useQueryClient();
  const { data = [], isLoading } = useQuery({ queryKey: ["my-listings"], queryFn: () => api<Listing[]>("/listings/mine") });

  async function remove(id: string) {
    if (!confirm("Delete this listing?")) return;
    await api(`/listings/${id}`, { method: "DELETE" });
    await queryClient.invalidateQueries({ queryKey: ["my-listings"] });
    toast.success("Listing deleted");
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-12">
      <div className="flex items-center justify-between gap-4">
        <div><h1 className="text-4xl font-black">My listings</h1><p className="mt-2 text-slate-500">Manage published spaces.</p></div>
        <Button asChild><Link href="/listings/create">Add listing</Link></Button>
      </div>
      {isLoading ? <p className="py-20 text-center">Loading…</p> : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.map((listing) => (
            <div key={listing._id} className="space-y-3">
              <ListingCard listing={listing} />
              <Card className="flex items-center justify-between gap-2 p-3">
                <Badge variant={listing.status === "active" ? "success" : "secondary"}>{listing.status}</Badge>
                <div className="flex gap-2">
                  <Button asChild size="sm" variant="outline"><Link href={`/listings/${listing._id}/edit`}>Edit</Link></Button>
                  <Button size="sm" variant="danger" onClick={() => remove(listing._id)}>Delete</Button>
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default function MineListings() {
  return <AuthGuard roles={["owner"]}><MyListings /></AuthGuard>;
}
