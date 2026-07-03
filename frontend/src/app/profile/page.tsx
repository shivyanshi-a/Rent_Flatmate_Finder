"use client";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm, Controller, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { profileSchema, type ProfileValues } from "@/lib/schemas";
import { AuthGuard } from "@/components/auth-guard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { TenantProfile } from "@/types";

function ProfileForm() {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: ["profile"], queryFn: () => api<TenantProfile | null>("/tenant-profile"), retry: false });
  const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema) as Resolver<ProfileValues>,
    defaultValues: { bio: "", smoking: "never", drinking: "never", diet: "any", sleepSchedule: "flexible", cleanliness: 3, pets: false, occupation: "", preferredRoomTypes: "private-room" }
  });

  useEffect(() => {
    if (!data) return;
    reset({
      bio: data.bio,
      budgetMin: data.budgetMin,
      budgetMax: data.budgetMax,
      preferredLocations: data.preferredLocations.join(", "),
      moveInDate: data.moveInDate.slice(0, 10),
      preferredRoomTypes: (data.preferredRoomTypes[0] ?? "private-room") as ProfileValues["preferredRoomTypes"],
      occupation: data.occupation,
      age: data.age ?? "",
      smoking: data.lifestyle.smoking,
      drinking: data.lifestyle.drinking,
      diet: data.lifestyle.diet,
      sleepSchedule: data.lifestyle.sleepSchedule,
      cleanliness: data.lifestyle.cleanliness,
      pets: data.lifestyle.pets
    });
  }, [data, reset]);

  async function onSubmit(values: ProfileValues) {
    await api("/tenant-profile", {
      method: "PATCH",
      data: {
        bio: values.bio,
        budgetMin: values.budgetMin,
        budgetMax: values.budgetMax,
        preferredLocations: values.preferredLocations.split(",").map((item) => item.trim()).filter(Boolean),
        moveInDate: values.moveInDate,
        preferredRoomTypes: [values.preferredRoomTypes],
        occupation: values.occupation,
        age: values.age === "" ? null : Number(values.age),
        lifestyle: {
          smoking: values.smoking,
          drinking: values.drinking,
          diet: values.diet,
          sleepSchedule: values.sleepSchedule,
          cleanliness: values.cleanliness,
          pets: values.pets
        }
      }
    });
    await queryClient.invalidateQueries({ queryKey: ["profile"] });
    toast.success("Profile saved");
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-12">
      <Card>
        <h1 className="text-3xl font-black">Matching profile</h1>
        <p className="mt-2 text-slate-500">These preferences power compatibility scoring.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2"><Label>Bio</Label><Textarea {...register("bio")} placeholder="A little about you" /></div>
          <div><Label>Minimum budget</Label><Input type="number" {...register("budgetMin")} />{errors.budgetMin && <p className="text-sm text-red-600">{errors.budgetMin.message}</p>}</div>
          <div><Label>Maximum budget</Label><Input type="number" {...register("budgetMax")} />{errors.budgetMax && <p className="text-sm text-red-600">{errors.budgetMax.message}</p>}</div>
          <div className="md:col-span-2"><Label>Preferred areas</Label><Input {...register("preferredLocations")} placeholder="Indiranagar, Koramangala" />{errors.preferredLocations && <p className="text-sm text-red-600">{errors.preferredLocations.message}</p>}</div>
          <div><Label>Move-in date</Label><Input type="date" {...register("moveInDate")} /></div>
          <div><Label>Preferred room type</Label>
            <Controller control={control} name="preferredRoomTypes" render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["private-room", "shared-room", "studio", "entire-flat"].map((item) => <SelectItem key={item} value={item}>{item.replaceAll("-", " ")}</SelectItem>)}</SelectContent></Select>
            )} />
          </div>
          <div><Label>Occupation</Label><Input {...register("occupation")} /></div>
          <div><Label>Age</Label><Input type="number" {...register("age")} /></div>
          {(["smoking", "drinking"] as const).map((field) => (
            <div key={field}><Label className="capitalize">{field}</Label>
              <Controller control={control} name={field} render={({ field: f }) => (
                <Select value={f.value} onValueChange={f.onChange}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["never", "occasionally", "regularly"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>
              )} />
            </div>
          ))}
          <div><Label>Diet</Label>
            <Controller control={control} name="diet" render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["vegetarian", "non-vegetarian", "vegan", "any"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>
            )} />
          </div>
          <div><Label>Sleep schedule</Label>
            <Controller control={control} name="sleepSchedule" render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["early", "flexible", "late"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>
            )} />
          </div>
          <div><Label>Cleanliness (1-5)</Label><Input type="number" min={1} max={5} {...register("cleanliness")} /></div>
          <div className="flex items-center gap-2 pt-6"><Controller control={control} name="pets" render={({ field }) => (<input id="pets" type="checkbox" checked={Boolean(field.value)} onChange={(event) => field.onChange(event.target.checked)} />)} /><Label htmlFor="pets">I have pets</Label></div>
          <Button className="md:col-span-2" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save profile"}</Button>
        </form>
      </Card>
    </main>
  );
}

export default function Profile() {
  return <AuthGuard roles={["tenant"]}><ProfileForm /></AuthGuard>;
}
