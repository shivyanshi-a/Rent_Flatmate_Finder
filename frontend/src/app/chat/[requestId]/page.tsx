"use client";
import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { io, type Socket } from "socket.io-client";
import { api } from "@/lib/api";
import { AuthGuard } from "@/components/auth-guard";
import { useAuth } from "@/store/auth";
import type { Message } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function ChatPage() {
  const { requestId } = useParams<{ requestId: string }>();
  const token = useAuth((s) => s.accessToken);
  const user = useAuth((s) => s.user);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    api<Message[]>(`/chat/${requestId}/messages`).then(setMessages);
    api(`/chat/${requestId}/read`, { method: "PATCH" }).catch(() => undefined);
  }, [requestId]);

  useEffect(() => {
    if (!token) return;
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:5000", { auth: { token } });
    socket.emit("chat:join", requestId);
    socket.on("chat:message", (message: Message) => setMessages((current) => current.some((item) => item._id === message._id) ? current : [...current, message]));
    socket.on("chat:typing", () => {
      setTyping(true);
      if (typingTimer.current) clearTimeout(typingTimer.current);
      typingTimer.current = setTimeout(() => setTyping(false), 1500);
    });
    socket.on("chat:read", () => setMessages((current) => current.map((item) => ({ ...item, readAt: item.readAt ?? new Date().toISOString() }))));
    socketRef.current = socket;
    return () => {
      socket.disconnect();
      if (typingTimer.current) clearTimeout(typingTimer.current);
    };
  }, [requestId, token]);

  function send(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    socketRef.current?.emit("chat:send", { requestId, content: text });
    setText("");
  }

  function handleTyping(value: string) {
    setText(value);
    socketRef.current?.emit("chat:typing", { requestId });
  }

  return (
    <main className="mx-auto flex h-[calc(100vh-64px)] max-w-3xl flex-col px-5 py-8">
      <h1 className="text-2xl font-black">Conversation</h1>
      {typing && <p className="mt-2 text-sm text-slate-500">Other participant is typing…</p>}
      <div className="my-5 flex-1 space-y-3 overflow-y-auto rounded-2xl bg-white p-5">
        {messages.map((message) => (
          <div key={message._id} className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm ${message.sender._id === user?._id ? "ml-auto bg-emerald-600 text-white" : "bg-slate-100"}`}>
            {message.content}
            {message.readAt && message.sender._id === user?._id && <p className="mt-1 text-xs opacity-70">Seen</p>}
          </div>
        ))}
      </div>
      <form onSubmit={send} className="flex gap-2">
        <Input value={text} onChange={(event) => handleTyping(event.target.value)} placeholder="Write a message…" />
        <Button>Send</Button>
      </form>
    </main>
  );
}

export default function Chat() {
  return <AuthGuard><ChatPage /></AuthGuard>;
}
