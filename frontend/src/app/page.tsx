import Link from "next/link";
import { ArrowRight, Bot, MessageCircle, ShieldCheck, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const features: Array<{ icon: LucideIcon; title: string; text: string }> = [
  { icon: Bot, title: "Explainable matching", text: "A transparent weighted score, enhanced by Gemini when configured." },
  { icon: MessageCircle, title: "Chat when it matters", text: "Accepted requests unlock secure, persisted real-time conversations." },
  { icon: ShieldCheck, title: "Built around trust", text: "Role-based access, validation, owner controls, and admin moderation." }
];

export default function Home() {
  return (
    <main>
      <section className="overflow-hidden bg-slate-950 px-5 py-24 text-white">
        <div className="mx-auto max-w-7xl">
          <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-300">Homes that fit more than your budget</span>
          <h1 className="mt-8 max-w-4xl text-5xl font-black tracking-tight md:text-7xl">Find a room. Meet your kind of people.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">NestMate blends practical filters with AI compatibility scoring, so the next place you call home actually feels like one.</p>
          <div className="mt-9 flex gap-3">
            <Button asChild size="lg"><Link href="/listings">Explore homes <ArrowRight className="ml-2" size={18} /></Link></Button>
            <Button asChild size="lg" variant="outline"><Link href="/signup" className="text-slate-900">List your space</Link></Button>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-20 md:grid-cols-3">
        {features.map(({ icon: Icon, title, text }) => (
          <Card key={title}>
            <Icon className="text-emerald-600" />
            <h2 className="mt-5 text-xl font-bold">{title}</h2>
            <p className="mt-2 text-slate-600">{text}</p>
          </Card>
        ))}
      </section>
    </main>
  );
}
