"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiList } from "@/lib/api";
import type { Listing } from "@/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ListingCard } from "@/components/listing-card";

export default function Listings() {
  const [filters, setFilters] = useState({ q: "", city: "", roomType: "", furnishing: "", sort: "newest", page: 1 });
  const [draft, setDraft] = useState(filters);
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value).map(([key, value]) => [key, String(value)])).toString();
  const { data, isLoading } = useQuery({
    queryKey: ["listings", filters],
    queryFn: () => apiList<Listing[]>(`/listings?${query}`)
  });

  return (
    <main className="mx-auto max-w-7xl px-5 py-12">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div><h1 className="text-4xl font-black">Explore homes</h1><p className="mt-2 text-slate-500">Real listings, practical details, smarter matches.</p></div>
      </div>
      <form onSubmit={(event) => { event.preventDefault(); setFilters({ ...draft, page: 1 }); }} className="mt-8 grid gap-3 rounded-2xl border bg-white p-5 md:grid-cols-6">
        <div className="md:col-span-2"><Label>Search</Label><Input value={draft.q} onChange={(e) => setDraft({ ...draft, q: e.target.value })} placeholder="City, area, or title" /></div>
        <div><Label>City</Label><Input value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} /></div>
        <div><Label>Room type</Label><Select value={draft.roomType || "all"} onValueChange={(value) => setDraft({ ...draft, roomType: value === "all" ? "" : value })}><SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger><SelectContent><SelectItem value="all">Any</SelectItem>{["private-room", "shared-room", "studio", "entire-flat"].map((item) => <SelectItem key={item} value={item}>{item.replaceAll("-", " ")}</SelectItem>)}</SelectContent></Select></div>
        <div><Label>Sort</Label><Select value={draft.sort} onValueChange={(value) => setDraft({ ...draft, sort: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="newest">Newest</SelectItem><SelectItem value="rent-asc">Rent low to high</SelectItem><SelectItem value="rent-desc">Rent high to low</SelectItem></SelectContent></Select></div>
        <div className="flex items-end"><Button className="w-full">Apply</Button></div>
      </form>
      {isLoading ? <p className="py-20 text-center">Finding places…</p> : (
        <>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{data?.items.map((listing) => <ListingCard key={listing._id} listing={listing} />)}</div>
          {data?.meta && data.meta.pages > 1 && (
            <div className="mt-8 flex justify-center gap-2">
              <Button variant="outline" disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>Previous</Button>
              <span className="grid place-items-center px-4 text-sm">Page {filters.page} of {data.meta.pages}</span>
              <Button variant="outline" disabled={filters.page >= data.meta.pages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Next</Button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
