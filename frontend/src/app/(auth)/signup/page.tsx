"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { registerSchema, type RegisterValues } from "@/lib/schemas";
import { useAuth } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { User } from "@/types";

export default function Signup() {
  const router = useRouter();
  const setSession = useAuth((s) => s.setSession);
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: "tenant" }
  });

  async function onSubmit(values: RegisterValues) {
    try {
      const data = await api<{ user: User; accessToken: string; refreshToken: string }>("/auth/register", { method: "POST", data: values });
      setSession(data);
      toast.success("Account created");
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Signup failed");
    }
  }

  return (
    <main className="mx-auto max-w-md px-5 py-20">
      <Card>
        <h1 className="text-3xl font-black">Join NestMate</h1>
        <p className="mt-2 text-slate-500">Create a tenant or owner account.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
          <div><Label htmlFor="name">Full name</Label><Input id="name" {...register("name")} />{errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}</div>
          <div><Label htmlFor="email">Email</Label><Input id="email" type="email" {...register("email")} />{errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}</div>
          <div><Label htmlFor="password">Password</Label><Input id="password" type="password" {...register("password")} />{errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}</div>
          <div>
            <Label>I am a</Label>
            <Controller control={control} name="role" render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="tenant">Tenant looking for a home</SelectItem>
                  <SelectItem value="owner">Owner listing a space</SelectItem>
                </SelectContent>
              </Select>
            )} />
          </div>
          <Button className="w-full" disabled={isSubmitting}>{isSubmitting ? "Creating account…" : "Create account"}</Button>
        </form>
        <p className="mt-5 text-sm">Already have an account? <Link href="/login" className="font-semibold text-emerald-700">Log in</Link></p>
      </Card>
    </main>
  );
}
