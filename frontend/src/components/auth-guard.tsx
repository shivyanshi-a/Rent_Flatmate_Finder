"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/auth";

export function AuthGuard({ children, roles }: { children: React.ReactNode; roles?: Array<"tenant" | "owner" | "admin"> }) {
  const router = useRouter();
  const { user, hydrated } = useAuth();

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (roles && !roles.includes(user.role)) router.replace("/dashboard");
  }, [hydrated, roles, router, user]);

  if (!hydrated || !user || (roles && !roles.includes(user.role))) {
    return <main className="p-20 text-center text-slate-500">Loading…</main>;
  }

  return children;
}
