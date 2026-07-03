"use client";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { AuthGuard } from "@/components/auth-guard";
import type { Notification } from "@/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function NotificationsPage() {
  const queryClient = useQueryClient();
  const { data = [], isLoading } = useQuery({ queryKey: ["notifications"], queryFn: () => api<Notification[]>("/notifications") });

  async function markRead(id: string) {
    await api(`/notifications/${id}/read`, { method: "PATCH" });
    await queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }

  async function markAllRead() {
    await api("/notifications/read-all", { method: "PATCH" });
    await queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-4xl font-black">Notifications</h1>
        <Button variant="outline" onClick={markAllRead}>Mark all read</Button>
      </div>
      {isLoading ? <p className="py-20 text-center">Loading…</p> : (
        <div className="mt-8 space-y-3">
          {data.map((notification) => (
            <Card key={notification._id} className={`${notification.isRead ? "opacity-60" : "border-emerald-200"}`}>
              <div className="flex items-start justify-between gap-4">
                <Link href={notification.link || "#"} className="flex-1">
                  <h2 className="font-bold">{notification.title}</h2>
                  <p className="mt-1 text-sm text-slate-600">{notification.body}</p>
                </Link>
                {!notification.isRead && <Button size="sm" variant="ghost" onClick={() => markRead(notification._id)}>Mark read</Button>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}

export default function Notifications() {
  return <AuthGuard><NotificationsPage /></AuthGuard>;
}
