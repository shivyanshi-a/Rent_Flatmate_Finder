import { InterestRequest } from "../models/InterestRequest";
import { Message } from "../models/Message";
import { AppError } from "../utils/AppError";
import { notify } from "./notification.service";

export async function assertChatParticipant(requestId: string, userId: string) {
  const request = await InterestRequest.findById(requestId);
  if (!request || request.status !== "accepted") throw new AppError(403, "Chat is available only for accepted requests", "CHAT_LOCKED");
  if (![request.tenant.toString(), request.owner.toString()].includes(userId)) throw new AppError(403, "You are not a participant in this chat", "FORBIDDEN");
  return request;
}

export async function getMessages(requestId: string, userId: string, before?: string) {
  await assertChatParticipant(requestId, userId);
  const filter: Record<string, unknown> = { request: requestId };
  if (before) filter.createdAt = { $lt: new Date(before) };
  return Message.find(filter).populate("sender", "name avatarUrl").sort({ createdAt: -1 }).limit(50).then((items) => items.reverse());
}

export async function sendMessage(requestId: string, senderId: string, content: string) {
  const request = await assertChatParticipant(requestId, senderId);
  const receiverId = request.tenant.toString() === senderId ? request.owner.toString() : request.tenant.toString();
  const message = await Message.create({ request: requestId, sender: senderId, receiver: receiverId, content: content.trim() });
  await notify({ recipient: receiverId, type: "new-message", title: "New message", body: content.trim().slice(0, 120), link: `/chat/${requestId}` });
  return message.populate("sender", "name avatarUrl");
}

export async function markRead(requestId: string, userId: string) {
  await assertChatParticipant(requestId, userId);
  await Message.updateMany({ request: requestId, receiver: userId, readAt: null }, { $set: { readAt: new Date() } });
}
