"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { AuthGuard } from "@/components/auth-guard";
import { useAuth } from "@/store/auth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function DashboardPage() {
  const user = useAuth((s) => s.user);
  const stats = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => api<Record<string, number>>("/admin/stats"),
    enabled: user?.role === "admin"
  });
  const myListings = useQuery({
    queryKey: ["my-listings"],
    queryFn: () => api<unknown[]>("/listings/mine"),
    enabled: user?.role === "owner"
  });

  return (
    <main className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-emerald-700">Good to see you, {user?.name}</p>
      <h1 className="mt-1 text-4xl font-black">{user?.role[0].toUpperCase()}{user?.role.slice(1)} dashboard</h1>
      {user?.role === "admin" && (
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {Object.entries(stats.data ?? {}).map(([key, value]) => (
            <Card key={key}><p className="text-sm text-slate-500">{key}</p><p className="mt-2 text-3xl font-black">{value}</p></Card>
          ))}
        </div>
      )}
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {user?.role === "tenant" && (
          <>
            <Card><h2 className="font-bold">Your preferences</h2><p className="my-3 text-sm text-slate-500">Keep matching inputs current.</p><Button asChild><Link href="/profile">Edit profile</Link></Button></Card>
            <Card><h2 className="font-bold">Interest requests</h2><p className="my-3 text-sm text-slate-500">Track owner decisions.</p><Button asChild variant="outline"><Link href="/requests">View requests</Link></Button></Card>
          </>
        )}
        {user?.role === "owner" && (
          <>
            <Card><h2 className="font-bold">Your listings</h2><p className="my-3 text-sm text-slate-500">{myListings.data?.length ?? 0} published spaces.</p><Button asChild><Link href="/listings/mine">Manage listings</Link></Button></Card>
            <Card><h2 className="font-bold">Tenant requests</h2><p className="my-3 text-sm text-slate-500">Review incoming interest.</p><Button asChild variant="outline"><Link href="/requests">Review</Link></Button></Card>
          </>
        )}
        {user?.role === "admin" && (
          <Card><h2 className="font-bold">Moderation</h2><p className="my-3 text-sm text-slate-500">Manage accounts and listing status.</p><Button asChild><Link href="/admin">Open admin console</Link></Button></Card>
        )}
        <Card><h2 className="font-bold">Notifications</h2><p className="my-3 text-sm text-slate-500">See requests and messages.</p><Button asChild variant="outline"><Link href="/notifications">Open inbox</Link></Button></Card>
      </div>
    </main>
  );
}

export default function Dashboard() {
  return <AuthGuard><DashboardPage /></AuthGuard>;
}
