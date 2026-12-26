import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { SuggestEventForm } from "@/components/events/SuggestEventForm";

export const metadata: Metadata = {
  title: "Suggest an Event | IIIT Allahabad Cultural Council",
  description:
    "Pitch a performance, workshop, competition, or jam session to the IIIT Allahabad Cultural Council.",
};

export default function SuggestEventPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-ink">
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 sm:pt-32 sm:pb-28 space-y-10">
        <div className="space-y-4">
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-stone-500 hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Events</span>
          </Link>

          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-amber-800 font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>CULTURAL COUNCIL • EVENT PROPOSAL</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ink leading-[1.02]">
            Suggest an Event
          </h1>

          <p className="text-sm sm:text-base text-stone-600 max-w-2xl leading-relaxed">
            Have an idea for a live performance, workshop, competition, or collaborative jam session?
            Submit your concept below and the Cultural Council will review dates, venue feasibility,
            and society coordination.
          </p>
        </div>

        <SuggestEventForm />
      </section>
    </div>
  );
}
