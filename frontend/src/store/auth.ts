"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/types";

type AuthState = {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  hydrated: boolean;
  setSession: (session: { user: User; accessToken: string; refreshToken: string }) => void;
  setUser: (user: User) => void;
  setHydrated: (hydrated: boolean) => void;
  clear: () => void;
};

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      hydrated: false,
      setSession: (session) => set({ ...session, hydrated: true }),
      setUser: (user) => set({ user }),
      setHydrated: (hydrated) => set({ hydrated }),
      clear: () => set({ user: null, accessToken: null, refreshToken: null, hydrated: true })
    }),
    {
      name: "nestmate-session",
      partialize: (state) => ({ user: state.user, accessToken: state.accessToken, refreshToken: state.refreshToken }),
      onRehydrateStorage: () => (state) => state?.setHydrated(true)
    }
  )
);
