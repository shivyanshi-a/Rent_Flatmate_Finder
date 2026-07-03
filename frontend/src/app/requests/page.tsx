"use client";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { AuthGuard } from "@/components/auth-guard";
import { useAuth } from "@/store/auth";
import type { Interest } from "@/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function RequestsPage() {
  const role = useAuth((s) => s.user?.role);
  const queryClient = useQueryClient();
  const { data = [], isLoading } = useQuery({ queryKey: ["requests"], queryFn: () => api<Interest[]>("/requests") });

  async function decide(id: string, status: "accepted" | "rejected") {
    await api(`/requests/${id}/status`, { method: "PATCH", data: { status } });
    await queryClient.invalidateQueries({ queryKey: ["requests"] });
    toast.success(`Request ${status}`);
  }

  async function withdraw(id: string) {
    await api(`/requests/${id}/withdraw`, { method: "PATCH" });
    await queryClient.invalidateQueries({ queryKey: ["requests"] });
    toast.success("Request withdrawn");
  }

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="text-4xl font-black">Interest requests</h1>
      {isLoading ? <p className="py-20 text-center">Loading…</p> : !data.length ? <p className="py-20 text-center text-slate-500">No requests yet.</p> : (
        <div className="mt-8 space-y-4">
          {data.map((request) => (
            <Card key={request._id} className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h2 className="font-bold">{request.listing.title}</h2>
                <p className="text-sm text-slate-500">{role === "owner" ? `From ${request.tenant.name}` : `Owner: ${request.owner.name}`}</p>
                <Badge className="mt-2" variant={request.status === "accepted" ? "success" : request.status === "pending" ? "warning" : "secondary"}>{request.status}</Badge>
                {request.message && <p className="mt-2 text-sm">{request.message}</p>}
              </div>
              <div className="flex gap-2">
                {role === "owner" && request.status === "pending" && (
                  <>
                    <Button size="sm" onClick={() => decide(request._id, "accepted")}>Accept</Button>
                    <Button size="sm" variant="outline" onClick={() => decide(request._id, "rejected")}>Reject</Button>
                  </>
                )}
                {role === "tenant" && request.status === "pending" && <Button size="sm" variant="outline" onClick={() => withdraw(request._id)}>Withdraw</Button>}
                {request.status === "accepted" && <Button asChild size="sm"><Link href={`/chat/${request._id}`}>Open chat</Link></Button>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}

export default function Requests() {
  return <AuthGuard roles={["tenant", "owner"]}><RequestsPage /></AuthGuard>;
}
