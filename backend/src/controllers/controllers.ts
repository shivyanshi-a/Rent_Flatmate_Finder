import type { Request, Response } from "express";
import { User } from "../models/User";
import { TenantProfile } from "../models/TenantProfile";
import { Listing } from "../models/Listing";
import { Notification } from "../models/Notification";
import { InterestRequest } from "../models/InterestRequest";
import { Message } from "../models/Message";
import * as auth from "../services/auth.service";
import * as listings from "../services/listing.service";
import * as requests from "../services/request.service";
import * as chat from "../services/chat.service";
import { notify } from "../services/notification.service";
import { scoreListing } from "../services/compatibility.service";
import { AppError } from "../utils/AppError";

const ok = (res: Response, data: unknown, status = 200, meta?: unknown) => res.status(status).json({ success: true, data, ...(meta ? { meta } : {}) });

export const authController = {
  register: async (req: Request, res: Response) => ok(res, await auth.register(req.body), 201),
  login: async (req: Request, res: Response) => ok(res, await auth.login(req.body)),
  refresh: async (req: Request, res: Response) => ok(res, await auth.refresh(req.body.refreshToken)),
  logout: async (req: Request, res: Response) => { await auth.logout(req.body.refreshToken); ok(res, { message: "Logged out" }); },
  me: async (req: Request, res: Response) => {
    const user = await User.findById(req.user!.id);
    if (!user) throw new AppError(404, "User not found", "NOT_FOUND");
    ok(res, user);
  }
};

export const listingController = {
  list: async (req: Request, res: Response) => {
    const result = await listings.listListings(req.query);
    ok(res, result.items, 200, result.meta);
  },
  mine: async (req: Request, res: Response) => ok(res, await Listing.find({ owner: req.user!.id }).sort({ createdAt: -1 })),
  get: async (req: Request, res: Response) => ok(res, await listings.getListing(String(req.params.id))),
  create: async (req: Request, res: Response) => ok(res, await listings.createListing(req.user!.id, req.body, req.files as Express.Multer.File[] ?? []), 201),
  update: async (req: Request, res: Response) => ok(res, await listings.updateListing(
    String(req.params.id),
    req.user!.id,
    req.body,
    req.user!.role === "admin",
    req.files as Express.Multer.File[] ?? [],
    Array.isArray(req.body.removeImages) ? req.body.removeImages as string[] : []
  )),
  remove: async (req: Request, res: Response) => { await listings.deleteListing(String(req.params.id), req.user!.id, req.user!.role === "admin"); res.status(204).send(); }
};

export const profileController = {
  get: async (req: Request, res: Response) => ok(res, await TenantProfile.findOne({ tenant: req.user!.id })),
  upsert: async (req: Request, res: Response) => ok(res, await TenantProfile.findOneAndUpdate({ tenant: req.user!.id }, { ...req.body, tenant: req.user!.id }, { upsert: true, new: true, runValidators: true }))
};

export const matchController = {
  get: async (req: Request, res: Response) => ok(res, await scoreListing(req.user!.id, String(req.params.listingId))),
  recompute: async (req: Request, res: Response) => ok(res, await scoreListing(req.user!.id, String(req.params.listingId), true))
};

export const requestController = {
  create: async (req: Request, res: Response) => ok(res, await requests.createInterest(req.user!.id, req.body.listingId, req.body.message), 201),
  list: async (req: Request, res: Response) => ok(res, await requests.listInterests(req.user!.id, req.user!.role)),
  decide: async (req: Request, res: Response) => ok(res, await requests.decideInterest(req.user!.id, String(req.params.id), req.body.status)),
  withdraw: async (req: Request, res: Response) => ok(res, await requests.withdrawInterest(req.user!.id, String(req.params.id)))
};

export const chatController = {
  messages: async (req: Request, res: Response) => ok(res, await chat.getMessages(String(req.params.requestId), req.user!.id, req.query.before as string | undefined)),
  read: async (req: Request, res: Response) => { await chat.markRead(String(req.params.requestId), req.user!.id); ok(res, { message: "Messages marked read" }); }
};

export const notificationController = {
  list: async (req: Request, res: Response) => ok(res, await Notification.find({ recipient: req.user!.id }).sort({ createdAt: -1 }).limit(100)),
  read: async (req: Request, res: Response) => {
    const item = await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user!.id }, { isRead: true }, { new: true });
    if (!item) throw new AppError(404, "Notification not found", "NOT_FOUND");
    ok(res, item);
  },
  readAll: async (req: Request, res: Response) => { await Notification.updateMany({ recipient: req.user!.id, isRead: false }, { isRead: true }); ok(res, { message: "All notifications marked read" }); }
};

export const adminController = {
  stats: async (_req: Request, res: Response) => {
    const [users, listingsCount, pendingRequests, messages] = await Promise.all([User.countDocuments(), Listing.countDocuments(), InterestRequest.countDocuments({ status: "pending" }), Message.countDocuments()]);
    ok(res, { users, listings: listingsCount, pendingRequests, messages });
  },
  users: async (req: Request, res: Response) => ok(res, await User.find().sort({ createdAt: -1 }).limit(Math.min(Number(req.query.limit) || 100, 200))),
  userStatus: async (req: Request, res: Response) => {
    if (req.params.id === req.user!.id && !req.body.isActive) throw new AppError(422, "You cannot disable your own account", "INVALID_REQUEST");
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: req.body.isActive, ...(!req.body.isActive ? { refreshTokenHash: null } : {}) }, { new: true });
    if (!user) throw new AppError(404, "User not found", "NOT_FOUND");
    ok(res, user);
  },
  listings: async (_req: Request, res: Response) => ok(res, await Listing.find().populate("owner", "name email").sort({ createdAt: -1 }).limit(200)),
  listingStatus: async (req: Request, res: Response) => {
    const listing = await Listing.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }).populate("owner", "name email");
    if (!listing) throw new AppError(404, "Listing not found", "NOT_FOUND");
    const owner = listing.owner as unknown as { _id: { toString: () => string } };
    await notify({
      recipient: owner._id.toString(),
      type: "listing-status",
      title: "Listing status updated",
      body: `Your listing "${listing.title}" is now ${req.body.status}.`,
      link: `/listings/${listing.id}`
    });
    ok(res, listing);
  }
};
