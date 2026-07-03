import { InterestRequest } from "../models/InterestRequest";
import { Listing } from "../models/Listing";
import { User } from "../models/User";
import { AppError } from "../utils/AppError";
import { sendEmail } from "./email.service";
import { notify } from "./notification.service";
import { scoreListing } from "./compatibility.service";

export async function createInterest(tenantId: string, listingId: string, message: string) {
  const listing = await Listing.findOne({ _id: listingId, status: "active" });
  if (!listing) throw new AppError(404, "Active listing not found", "NOT_FOUND");
  if (listing.owner.toString() === tenantId) throw new AppError(422, "You cannot request your own listing", "INVALID_REQUEST");

  const existing = await InterestRequest.findOne({ tenant: tenantId, listing: listingId });
  let request;
  if (existing) {
    if (existing.status === "pending" || existing.status === "accepted") {
      throw new AppError(409, "You already have an active request for this listing", "REQUEST_EXISTS");
    }
    existing.status = "pending";
    existing.message = message;
    existing.decidedAt = null;
    request = await existing.save();
  } else {
    request = await InterestRequest.create({ tenant: tenantId, owner: listing.owner, listing: listingId, message });
  }

  const score = await scoreListing(tenantId, listingId).catch(() => null);
  await notify({
    recipient: listing.owner.toString(),
    type: "request-received",
    title: "New interest request",
    body: `${score ? `${score.score}% match: ` : ""}A tenant is interested in ${listing.title}.`,
    link: "/requests"
  });
  const owner = await User.findById(listing.owner).select("email");
  if (owner && score && score.score >= 80) {
    await sendEmail(
      owner.email,
      "High-match tenant interested in your listing",
      `A ${score.score}% compatible tenant sent an interest request for "${listing.title}". Open NestMate to review it.`
    );
  }
  return request.populate([
    { path: "listing", select: "title rent images location" },
    { path: "tenant", select: "name avatarUrl" }
  ]);
}

export async function listInterests(userId: string, role: "tenant" | "owner" | "admin") {
  const filter = role === "tenant" ? { tenant: userId } : role === "owner" ? { owner: userId } : {};
  return InterestRequest.find(filter)
    .populate("listing", "title rent images location status")
    .populate("tenant", "name avatarUrl email")
    .populate("owner", "name avatarUrl email")
    .sort({ createdAt: -1 });
}

export async function decideInterest(ownerId: string, id: string, status: "accepted" | "rejected") {
  const request = await InterestRequest.findOne({ _id: id, owner: ownerId }).populate("listing", "title");
  if (!request) throw new AppError(404, "Request not found", "NOT_FOUND");
  if (request.status !== "pending") throw new AppError(409, "Only pending requests can be decided", "INVALID_STATE");
  request.status = status;
  request.decidedAt = new Date();
  await request.save();
  const title = (request.listing as unknown as { title: string }).title;
  await notify({
    recipient: request.tenant.toString(),
    type: status === "accepted" ? "request-accepted" : "request-rejected",
    title: `Request ${status}`,
    body: `Your request for ${title} was ${status}.`,
    link: status === "accepted" ? `/chat/${request.id}` : "/requests"
  });
  const tenant = await User.findById(request.tenant).select("email");
  if (tenant) await sendEmail(tenant.email, `Your NestMate request was ${status}`, `Your interest request for "${title}" was ${status}.`);
  return request;
}

export async function withdrawInterest(tenantId: string, id: string) {
  const request = await InterestRequest.findOne({ _id: id, tenant: tenantId }).populate("listing", "title");
  if (!request) throw new AppError(404, "Request not found", "NOT_FOUND");
  if (request.status !== "pending") throw new AppError(409, "Only pending requests can be withdrawn", "INVALID_STATE");
  request.status = "withdrawn";
  await request.save();
  const title = (request.listing as unknown as { title: string }).title;
  await notify({
    recipient: request.owner.toString(),
    type: "request-received",
    title: "Interest request withdrawn",
    body: `A tenant withdrew their request for ${title}.`,
    link: "/requests"
  });
  return request;
}
