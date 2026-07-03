import { Router } from "express";
import rateLimit from "express-rate-limit";
import { authenticate } from "../middleware/auth";
import { authorize } from "../middleware/authorize";
import { validate } from "../middleware/validate";
import { uploadImages } from "../middleware/upload";
import { parseListingMultipart } from "../middleware/parseMultipart";
import { asyncHandler } from "../utils/asyncHandler";
import * as s from "../validators/schemas";
import { adminController, authController, chatController, listingController, matchController, notificationController, profileController, requestController } from "../controllers/controllers";

export const api = Router();
const authLimit = rateLimit({ windowMs: 15 * 60_000, limit: 30, standardHeaders: "draft-8", legacyHeaders: false });
const a = (handler: Parameters<typeof asyncHandler>[0]) => asyncHandler(handler);

api.post("/auth/register", authLimit, validate(s.registerSchema), a(authController.register));
api.post("/auth/login", authLimit, validate(s.loginSchema), a(authController.login));
api.post("/auth/refresh", authLimit, validate(s.refreshSchema), a(authController.refresh));
api.post("/auth/logout", validate(s.refreshSchema), a(authController.logout));
api.get("/auth/me", authenticate, a(authController.me));

api.get("/listings", validate(s.listListingsSchema), a(listingController.list));
api.get("/listings/mine", authenticate, authorize("owner"), a(listingController.mine));
api.get("/listings/:id", validate(s.idParams), a(listingController.get));
api.post("/listings", authenticate, authorize("owner"), uploadImages.array("images", 8), parseListingMultipart, validate(s.createListingSchema), a(listingController.create));
api.patch("/listings/:id", authenticate, authorize("owner", "admin"), uploadImages.array("images", 8), parseListingMultipart, validate(s.updateListingSchema), a(listingController.update));
api.delete("/listings/:id", authenticate, authorize("owner", "admin"), validate(s.idParams), a(listingController.remove));

api.get("/tenant-profile", authenticate, authorize("tenant"), a(profileController.get));
api.patch("/tenant-profile", authenticate, authorize("tenant"), validate(s.profileSchema), a(profileController.upsert));
api.get("/compatibility/:listingId", authenticate, authorize("tenant"), validate(s.listingIdParams), a(matchController.get));
api.post("/compatibility/:listingId/recompute", authenticate, authorize("tenant"), validate(s.listingIdParams), a(matchController.recompute));

api.post("/requests", authenticate, authorize("tenant"), validate(s.createRequestSchema), a(requestController.create));
api.get("/requests", authenticate, authorize("tenant", "owner", "admin"), a(requestController.list));
api.patch("/requests/:id/status", authenticate, authorize("owner"), validate(s.statusSchema), a(requestController.decide));
api.patch("/requests/:id/withdraw", authenticate, authorize("tenant"), validate(s.idParams), a(requestController.withdraw));

api.get("/chat/:requestId/messages", authenticate, validate(s.requestIdParams), a(chatController.messages));
api.patch("/chat/:requestId/read", authenticate, validate(s.requestIdParams), a(chatController.read));
api.get("/notifications", authenticate, a(notificationController.list));
api.patch("/notifications/read-all", authenticate, a(notificationController.readAll));
api.patch("/notifications/:id/read", authenticate, validate(s.idParams), a(notificationController.read));

api.get("/admin/stats", authenticate, authorize("admin"), a(adminController.stats));
api.get("/admin/users", authenticate, authorize("admin"), a(adminController.users));
api.patch("/admin/users/:id/status", authenticate, authorize("admin"), validate(s.adminUserStatusSchema), a(adminController.userStatus));
api.get("/admin/listings", authenticate, authorize("admin"), a(adminController.listings));
api.patch("/admin/listings/:id/status", authenticate, authorize("admin"), validate(s.adminListingStatusSchema), a(adminController.listingStatus));
