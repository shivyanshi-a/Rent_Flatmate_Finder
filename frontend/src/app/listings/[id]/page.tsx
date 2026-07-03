"use client";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { imageUrl } from "@/lib/images";
import { money } from "@/lib/utils";
import { interestSchema, type InterestValues } from "@/lib/schemas";
import type { Listing } from "@/types";
import { useAuth } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";

type Match = { score: number; explanation: string; algorithm: string };

export default function ListingDetail() {
  const { id } = useParams<{ id: string }>();
  const user = useAuth((s) => s.user);
  const queryClient = useQueryClient();
  const [showInterest, setShowInterest] = useState(false);
  const { data } = useQuery({ queryKey: ["listing", id], queryFn: () => api<Listing>(`/listings/${id}`) });
  const match = useQuery({
    queryKey: ["match", id],
    queryFn: () => api<Match>(`/compatibility/${id}`),
    enabled: user?.role === "tenant"
  });
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<InterestValues>({
    resolver: zodResolver(interestSchema) as Resolver<InterestValues>,
    defaultValues: { message: "" }
  });

  if (!data) return <main className="p-20 text-center">Loading…</main>;

  async function sendInterest(values: InterestValues) {
    await api("/requests", { method: "POST", data: { listingId: id, message: values.message } });
    toast.success("Interest request sent");
    setShowInterest(false);
  }

  async function recompute() {
    await api(`/compatibility/${id}/recompute`, { method: "POST" });
    await queryClient.invalidateQueries({ queryKey: ["match", id] });
    toast.success("Compatibility score refreshed");
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-12">
      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <section>
          <div className="grid gap-3 md:grid-cols-2">
            {(data.images.length ? data.images : [""]).slice(0, 4).map((image, index) => (
              <div key={index} className={`rounded-3xl bg-emerald-100 bg-cover bg-center ${index === 0 ? "md:col-span-2 h-96" : "h-48"}`} style={image ? { backgroundImage: `url(${imageUrl(image)})` } : undefined} />
            ))}
          </div>
          <h1 className="mt-7 text-4xl font-black">{data.title}</h1>
          <p className="mt-2 text-slate-500">{data.location.address}, {data.location.city}</p>
          <div className="mt-4 flex gap-2"><Badge>{data.roomType.replaceAll("-", " ")}</Badge><Badge variant="secondary">{data.furnishing}</Badge></div>
          <p className="mt-7 whitespace-pre-wrap leading-7 text-slate-700">{data.description}</p>
          <h2 className="mt-8 font-bold">Amenities</h2>
          <div className="mt-3 flex flex-wrap gap-2">{data.amenities.map((item) => <Badge key={item} variant="secondary">{item}</Badge>)}</div>
        </section>
        <aside>
          <Card className="sticky top-24">
            <p className="text-3xl font-black text-emerald-700">{money(data.rent)} <small className="text-sm font-normal text-slate-500">/ month</small></p>
            <p className="mt-2 text-sm">Deposit {money(data.deposit)}</p>
            {match.data && (
              <div className="mt-6 rounded-xl bg-emerald-50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <strong>{match.data.score}% compatible</strong>
                  <Badge variant="outline">{match.data.algorithm}</Badge>
                </div>
                <p className="mt-1 text-sm text-slate-600">{match.data.explanation}</p>
                <Button variant="ghost" size="sm" className="mt-2" onClick={recompute}>Refresh score</Button>
              </div>
            )}
            {user?.role === "tenant" ? (
              showInterest ? (
                <form onSubmit={handleSubmit(sendInterest)} className="mt-6 space-y-3">
                  <Label>Message to owner</Label>
                  <Textarea {...register("message")} placeholder="Introduce yourself and why this home fits." />
                  <Button className="w-full" disabled={isSubmitting}>Send interest</Button>
                </form>
              ) : (
                <Button className="mt-6 w-full" onClick={() => setShowInterest(true)}>Send interest</Button>
              )
            ) : (
              <p className="mt-6 text-sm text-slate-500">Log in as a tenant to request this home.</p>
            )}
          </Card>
        </aside>
      </div>
    </main>
  );
}
