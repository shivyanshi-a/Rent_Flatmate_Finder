"use client";
import { useEffect } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/store/auth";
import type { User } from "@/types";

export function AuthInit() {
  const { accessToken, setUser, clear, hydrated } = useAuth();

  useEffect(() => {
    if (!hydrated || !accessToken) return;
    api<User>("/auth/me")
      .then(setUser)
      .catch(() => clear());
  }, [accessToken, clear, hydrated, setUser]);

  return null;
}
