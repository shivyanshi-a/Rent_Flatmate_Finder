import type { Server, Socket } from "socket.io";
import { verifyAccessToken } from "../utils/tokens";
import { assertChatParticipant, markRead, sendMessage } from "../services/chat.service";
import { logger } from "../utils/logger";

type ClientEvents = {
  "chat:join": (requestId: string, ack?: (result: { ok: boolean; error?: string }) => void) => void;
  "chat:send": (payload: { requestId: string; content: string }, ack?: (result: { ok: boolean; data?: unknown; error?: string }) => void) => void;
  "chat:typing": (payload: { requestId: string; typing: boolean }) => void;
  "chat:read": (requestId: string) => void;
};

export function configureSockets(io: Server) {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (typeof token !== "string") throw new Error("Missing token");
      socket.data.user = verifyAccessToken(token);
      next();
    } catch { next(new Error("Authentication failed")); }
  });

  io.on("connection", (rawSocket) => {
    const socket = rawSocket as Socket<ClientEvents, Record<string, (...args: unknown[]) => void>>;
    const userId = socket.data.user.sub as string;
    socket.join(`user:${userId}`);

    socket.on("chat:join", async (requestId, ack) => {
      try { await assertChatParticipant(requestId, userId); await socket.join(`chat:${requestId}`); ack?.({ ok: true }); }
      catch (error) { ack?.({ ok: false, error: error instanceof Error ? error.message : "Unable to join chat" }); }
    });
    socket.on("chat:send", async ({ requestId, content }, ack) => {
      try {
        if (!content?.trim() || content.trim().length > 2000) throw new Error("Message must contain 1–2000 characters");
        const message = await sendMessage(requestId, userId, content);
        io.to(`chat:${requestId}`).emit("chat:message", message);
        ack?.({ ok: true, data: message });
      } catch (error) { ack?.({ ok: false, error: error instanceof Error ? error.message : "Unable to send message" }); }
    });
    socket.on("chat:typing", async ({ requestId, typing }) => {
      try { await assertChatParticipant(requestId, userId); socket.to(`chat:${requestId}`).emit("chat:typing", { userId, typing }); } catch { /* ignore unauthorized signal */ }
    });
    socket.on("chat:read", async (requestId) => {
      try { await markRead(requestId, userId); socket.to(`chat:${requestId}`).emit("chat:read", { userId }); } catch { /* ignore */ }
    });
    socket.on("error", (error) => logger.warn({ err: error, userId }, "Socket error"));
  });
}
