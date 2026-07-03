import Link from "next/link";
import { MapPin } from "lucide-react";
import type { Listing } from "@/types";
import { imageUrl } from "@/lib/images";
import { money } from "@/lib/utils";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";

export function ListingCard({ listing }: { listing: Listing }) {
  const src = imageUrl(listing.images[0]);
  return (
    <Link href={`/listings/${listing._id}`}>
      <Card className="overflow-hidden p-0 transition hover:-translate-y-1 hover:shadow-lg">
        <div className="h-48 bg-gradient-to-br from-emerald-100 to-cyan-100 bg-cover bg-center" style={src ? { backgroundImage: `url(${src})` } : undefined} />
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-bold">{listing.title}</h3>
            <span className="whitespace-nowrap font-black text-emerald-700">{money(listing.rent)}<small className="font-normal">/mo</small></span>
          </div>
          <p className="mt-2 flex items-center gap-1 text-sm text-slate-500"><MapPin size={14} />{listing.location.area}, {listing.location.city}</p>
          <div className="mt-4 flex gap-2"><Badge variant="secondary">{listing.roomType.replaceAll("-", " ")}</Badge><Badge variant="secondary">{listing.furnishing}</Badge></div>
        </div>
      </Card>
    </Link>
  );
}
