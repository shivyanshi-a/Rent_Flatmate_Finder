import { Notification } from "../models/Notification";
import { emitToUser } from "./socketHub";

type NewNotification = {
  recipient: string; type: "request-received" | "request-accepted" | "request-rejected" | "new-message" | "listing-status" | "system";
  title: string; body: string; link?: string;
};

export async function notify(input: NewNotification) {
  const notification = await Notification.create(input);
  emitToUser(input.recipient, "notification:new", notification.toJSON());
  return notification;
}
