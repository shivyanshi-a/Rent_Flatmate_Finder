"use client";
import { useEffect, useRef } from "react";
import { io, type Socket } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/store/auth";
import type { Notification } from "@/types";

export function useNotificationSocket() {
  const token = useAuth((s) => s.accessToken);
  const user = useAuth((s) => s.user);
  const queryClient = useQueryClient();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!token || !user) return;
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:5000", { auth: { token } });
    socket.on("notification:new", (notification: Notification) => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast(notification.title, { description: notification.body });
    });
    socketRef.current = socket;
    return () => {
      socket.disconnect();
    };
  }, [queryClient, token, user]);
}
