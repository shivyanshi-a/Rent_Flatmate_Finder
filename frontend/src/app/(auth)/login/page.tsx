"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { loginSchema, type LoginValues } from "@/lib/schemas";
import { useAuth } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { User } from "@/types";

export default function Login() {
  const router = useRouter();
  const setSession = useAuth((s) => s.setSession);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginValues) {
    try {
      const data = await api<{ user: User; accessToken: string; refreshToken: string }>("/auth/login", { method: "POST", data: values });
      setSession(data);
      toast.success("Welcome back");
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Login failed");
    }
  }

  return (
    <main className="mx-auto max-w-md px-5 py-20">
      <Card>
        <h1 className="text-3xl font-black">Welcome back</h1>
        <p className="mt-2 text-slate-500">Log in to continue to NestMate.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
          <div><Label htmlFor="email">Email</Label><Input id="email" type="email" {...register("email")} />{errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}</div>
          <div><Label htmlFor="password">Password</Label><Input id="password" type="password" {...register("password")} />{errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}</div>
          <Button className="w-full" disabled={isSubmitting}>{isSubmitting ? "Logging in…" : "Log in"}</Button>
        </form>
        <p className="mt-5 text-sm">New here? <Link href="/signup" className="font-semibold text-emerald-700">Create an account</Link></p>
      </Card>
    </main>
  );
}
