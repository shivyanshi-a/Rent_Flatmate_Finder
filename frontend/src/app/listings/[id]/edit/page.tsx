"use client";
import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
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

function EditListingForm() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data } = useQuery({ queryKey: ["listing", id], queryFn: () => api<Listing>(`/listings/${id}`) });
  const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm<ListingValues>({
    resolver: zodResolver(listingSchema) as Resolver<ListingValues>
  });

  useEffect(() => {
    if (!data) return;
    reset({
      title: data.title,
      description: data.description,
      address: data.location.address,
      area: data.location.area,
      city: data.location.city,
      state: data.location.state,
      postalCode: data.location.postalCode ?? "",
      rent: data.rent,
      deposit: data.deposit,
      roomType: data.roomType as ListingValues["roomType"],
      furnishing: data.furnishing as ListingValues["furnishing"],
      amenities: data.amenities.join(", "),
      houseRules: "",
      availableFrom: data.availableFrom.slice(0, 10),
      capacity: data.capacity
    });
  }, [data, reset]);

  async function onSubmit(values: ListingValues, event?: React.BaseSyntheticEvent) {
    const files = (event?.target as HTMLFormElement).elements.namedItem("images") as HTMLInputElement;
    const payload = new FormData();
    payload.set("title", values.title);
    payload.set("description", values.description);
    payload.set("rent", String(values.rent));
    payload.set("deposit", String(values.deposit));
    payload.set("roomType", values.roomType);
    payload.set("furnishing", values.furnishing);
    payload.set("availableFrom", values.availableFrom);
    payload.set("capacity", String(values.capacity));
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
    Array.from(files.files ?? []).forEach((file) => payload.append("images", file));
    await api(`/listings/${id}`, { method: "PATCH", data: payload });
    toast.success("Listing updated");
    router.push(`/listings/${id}`);
  }

  if (!data) return <main className="p-20 text-center">Loading…</main>;

  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <Card>
        <h1 className="text-3xl font-black">Edit listing</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2"><Label>Title</Label><Input {...register("title")} />{errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}</div>
          <div className="md:col-span-2"><Label>Description</Label><Textarea {...register("description")} /></div>
          <div><Label>Rent</Label><Input type="number" {...register("rent")} /></div>
          <div><Label>Deposit</Label><Input type="number" {...register("deposit")} /></div>
          <div><Label>Room type</Label><Controller control={control} name="roomType" render={({ field }) => (<Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["private-room", "shared-room", "studio", "entire-flat"].map((item) => <SelectItem key={item} value={item}>{item.replaceAll("-", " ")}</SelectItem>)}</SelectContent></Select>)} /></div>
          <div><Label>Furnishing</Label><Controller control={control} name="furnishing" render={({ field }) => (<Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["furnished", "semi-furnished", "unfurnished"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>)} /></div>
          <div className="md:col-span-2"><Label>Add photos</Label><Input name="images" type="file" accept="image/png,image/jpeg,image/webp" multiple /></div>
          <Button className="md:col-span-2" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save changes"}</Button>
        </form>
      </Card>
    </main>
  );
}

export default function EditListing() {
  return <AuthGuard roles={["owner", "admin"]}><EditListingForm /></AuthGuard>;
}
