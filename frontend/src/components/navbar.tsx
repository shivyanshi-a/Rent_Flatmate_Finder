"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Bell, Home, LogOut, UserCircle } from "lucide-react";
import { api, logoutApi } from "@/lib/api";
import { useAuth } from "@/store/auth";
import { useNotificationSocket } from "@/hooks/use-notification-socket";
import type { Notification } from "@/types";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";

export function Navbar() {
  const router = useRouter();
  const { user } = useAuth();
  useNotificationSocket();
  const notifications = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api<Notification[]>("/notifications"),
    enabled: Boolean(user),
    refetchInterval: 60_000
  });
  const unread = notifications.data?.filter((item) => !item.isRead).length ?? 0;

  async function logout() {
    await logoutApi();
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2 text-xl font-black text-slate-900">
          <span className="grid size-9 place-items-center rounded-xl bg-emerald-600 text-white"><Home size={19} /></span>
          NestMate
        </Link>
        <nav className="flex items-center gap-1">
          <Link href="/listings" className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-950">Explore</Link>
          {user ? (
            <>
              <Link href="/dashboard" className="px-3 py-2 text-sm font-medium">Dashboard</Link>
              {user.role === "tenant" && <Link href="/profile" className="hidden px-3 py-2 text-sm font-medium md:inline">Profile</Link>}
              {user.role === "owner" && <Link href="/listings/mine" className="hidden px-3 py-2 text-sm font-medium md:inline">My listings</Link>}
              <Link href="/requests" className="hidden px-3 py-2 text-sm font-medium md:inline">Requests</Link>
              <Link href="/notifications" className="relative px-3 py-2 text-sm font-medium">
                <Bell size={18} />
                {unread > 0 && <Badge className="absolute -right-1 -top-1 min-w-5 justify-center px-1">{unread}</Badge>}
              </Link>
              <Button variant="ghost" size="sm" onClick={logout}><LogOut size={16} /></Button>
              <span className="hidden items-center gap-1 px-2 text-sm text-slate-500 lg:flex"><UserCircle size={16} />{user.name}</span>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm"><Link href="/login">Log in</Link></Button>
              <Button asChild size="sm"><Link href="/signup">Join free</Link></Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
