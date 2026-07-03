"use client";
import { useRouter } from "next/navigation";
import { useForm, Controller, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { listingSchema, type ListingValues } from "@/lib/schemas";
import { AuthGuard } from "@/components/auth-guard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Listing } from "@/types";

function CreateListingForm() {
  const router = useRouter();
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<ListingValues>({
    resolver: zodResolver(listingSchema) as Resolver<ListingValues>,
    defaultValues: { deposit: 0, capacity: 1, roomType: "private-room", furnishing: "furnished", postalCode: "", amenities: "", houseRules: "" }
  });

  async function onSubmit(values: ListingValues, event?: React.BaseSyntheticEvent) {
    const files = (event?.target as HTMLFormElement).elements.namedItem("images") as HTMLInputElement;
    const payload = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (key === "address" || key === "area" || key === "city" || key === "state" || key === "postalCode") return;
      payload.set(key, String(value));
    });
    payload.set("location", JSON.stringify({
      address: values.address,
      area: values.area,
      city: values.city,
      state: values.state,
      postalCode: values.postalCode,
      coordinates: { lat: null, lng: null }
    }));
    payload.set("amenities", JSON.stringify(values.amenities.split(",").map((item) => item.trim()).filter(Boolean)));
    payload.set("houseRules", JSON.stringify(values.houseRules.split(",").map((item) => item.trim()).filter(Boolean)));
    payload.set("status", "active");
    Array.from(files.files ?? []).forEach((file) => payload.append("images", file));
    try {
      const item = await api<Listing>("/listings", { method: "POST", data: payload });
      toast.success("Listing published");
      router.push(`/listings/${item._id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not publish listing");
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <Card>
        <h1 className="text-3xl font-black">List a space</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2"><Label>Title</Label><Input {...register("title")} />{errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}</div>
          <div><Label>Monthly rent</Label><Input type="number" {...register("rent")} /></div>
          <div><Label>Deposit</Label><Input type="number" {...register("deposit")} /></div>
          <div className="md:col-span-2"><Label>Description</Label><Textarea {...register("description")} />{errors.description && <p className="text-sm text-red-600">{errors.description.message}</p>}</div>
          {(["address", "area", "city", "state", "postalCode"] as const).map((field) => <div key={field}><Label className="capitalize">{field}</Label><Input {...register(field)} /></div>)}
          <div><Label>Room type</Label><Controller control={control} name="roomType" render={({ field }) => (<Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["private-room", "shared-room", "studio", "entire-flat"].map((item) => <SelectItem key={item} value={item}>{item.replaceAll("-", " ")}</SelectItem>)}</SelectContent></Select>)} /></div>
          <div><Label>Furnishing</Label><Controller control={control} name="furnishing" render={({ field }) => (<Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["furnished", "semi-furnished", "unfurnished"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>)} /></div>
          <div><Label>Available from</Label><Input type="date" {...register("availableFrom")} /></div>
          <div><Label>Capacity</Label><Input type="number" {...register("capacity")} /></div>
          <div className="md:col-span-2"><Label>Amenities</Label><Input {...register("amenities")} placeholder="Wi-Fi, AC, parking" /></div>
          <div className="md:col-span-2"><Label>House rules</Label><Input {...register("houseRules")} placeholder="No smoking, quiet after 10pm" /></div>
          <div className="md:col-span-2"><Label>Photos</Label><Input name="images" type="file" accept="image/png,image/jpeg,image/webp" multiple /></div>
          <Button className="md:col-span-2" disabled={isSubmitting}>{isSubmitting ? "Publishing…" : "Publish listing"}</Button>
        </form>
      </Card>
    </main>
  );
}

export default function CreateListing() {
  return <AuthGuard roles={["owner"]}><CreateListingForm /></AuthGuard>;
}
