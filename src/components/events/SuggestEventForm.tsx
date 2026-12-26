"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Send,
  Calendar,
  MapPin,
  Users,
  Sparkles,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";

const SOCIETIES = [
  "Acoustics & Media Society (AMS)",
  "Geneticx (Dance)",
  "Sarasva (Literary)",
  "Nirmiti (Fine Arts)",
  "Rangtarangini (Dramatics)",
  "Virtuosi (Music)",
  "Cross-Society / Open Council",
];

const CATEGORIES = [
  "Performance / Showcase",
  "Workshop / Masterclass",
  "Competition / Battle",
  "Jam Session / Open Mic",
  "Exhibition / Installation",
  "Screening / Talk",
  "Other",
];

const VENUES = [
  "Main Auditorium (1,000 cap.)",
  "Open Air Theatre (OAT)",
  "Main Arena Ground",
  "CC-3 Auditorium",
  "Amphitheatre",
  "Seminar Hall / Classroom",
  "Flexible / TBD",
];

interface FormState {
  eventName: string;
  society: string;
  category: string;
  proposedDate: string;
  alternateDate: string;
  venue: string;
  expectedFootfall: string;
  estimatedBudget: string;
  eventIdea: string;
  requirements: string;
  organizerName: string;
  organizerEmail: string;
  organizerPhone: string;
}

const initialForm: FormState = {
  eventName: "",
  society: SOCIETIES[0],
  category: CATEGORIES[0],
  proposedDate: "",
  alternateDate: "",
  venue: VENUES[0],
  expectedFootfall: "",
  estimatedBudget: "",
  eventIdea: "",
  requirements: "",
  organizerName: "",
  organizerEmail: "",
  organizerPhone: "",
};

export function SuggestEventForm() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const update = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/events/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please review your inputs and try again.");
        setSubmitting(false);
        return;
      }

      setSubmittedId(data.id);
      setForm(initialForm);
    } catch {
      setError("Network error while submitting proposal. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="bg-white border border-stone-300/90 rounded-3xl p-8 sm:p-12 text-center space-y-5 shadow-sm">
        <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
          <CheckCircle2 className="w-7 h-7 text-emerald-700" />
        </div>
        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-emerald-800 font-bold">
            Proposal Received • Ref #{submittedId.slice(-6).toUpperCase()}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
            Thank You for Your Idea
          </h2>
          <p className="text-sm text-stone-600 max-w-lg mx-auto leading-relaxed">
            Your event proposal has been logged with the Cultural Council for review.
            Our coordinators will evaluate feasibility and reach out via email.
          </p>
        </div>
        <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setSubmittedId(null)}
            className="px-6 py-2.5 rounded-full bg-ink text-[#FAF8F5] font-mono text-xs uppercase tracking-widest font-semibold hover:bg-stone-800 transition-colors cursor-pointer"
          >
            Submit Another Idea
          </button>
          <Link
            href="/events"
            className="px-6 py-2.5 rounded-full border border-stone-300 bg-white text-ink font-mono text-xs uppercase tracking-widest font-semibold hover:bg-stone-100 transition-colors"
          >
            View Events Calendar
          </Link>
        </div>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-stone-300 bg-[#FAF8F5] px-4 py-2.5 text-sm text-ink placeholder:text-stone-400 focus:border-ink focus:outline-none focus:ring-2 focus:ring-amber-600/20 transition-colors";
  const labelClass =
    "block font-mono text-[10px] uppercase tracking-wider text-stone-600 font-semibold mb-1.5";

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-stone-300/90 rounded-3xl p-6 sm:p-10 shadow-sm space-y-8"
    >
      {error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* 1. Core Event Info */}
      <div className="space-y-5">
        <div className="flex items-center gap-2 border-b border-stone-200 pb-2.5">
          <Sparkles className="w-4 h-4 text-amber-700" />
          <h2 className="font-serif text-xl font-bold text-ink">Event Details</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label htmlFor="eventName" className={labelClass}>
              Event Name *
            </label>
            <input
              id="eventName"
              type="text"
              required
              minLength={3}
              maxLength={140}
              value={form.eventName}
              onChange={(e) => update("eventName", e.target.value)}
              placeholder="e.g., Acoustic Courtyard Night, Street Poetry Slam"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="society" className={labelClass}>
              Host Society / Category Lead *
            </label>
            <select
              id="society"
              required
              value={form.society}
              onChange={(e) => update("society", e.target.value)}
              className={inputClass}
            >
              {SOCIETIES.map((soc) => (
                <option key={soc} value={soc}>
                  {soc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="category" className={labelClass}>
              Event Format *
            </label>
            <select
              id="category"
              required
              value={form.category}
              onChange={(e) => update("category", e.target.value)}
              className={inputClass}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. Dates, Venue & Scale */}
      <div className="space-y-5">
        <div className="flex items-center gap-2 border-b border-stone-200 pb-2.5">
          <Calendar className="w-4 h-4 text-amber-700" />
          <h2 className="font-serif text-xl font-bold text-ink">Schedule &amp; Logistics</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label htmlFor="proposedDate" className={labelClass}>
              Preferred Date *
            </label>
            <input
              id="proposedDate"
              type="date"
              required
              value={form.proposedDate}
              onChange={(e) => update("proposedDate", e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="alternateDate" className={labelClass}>
              Backup Date (Optional)
            </label>
            <input
              id="alternateDate"
              type="date"
              value={form.alternateDate}
              onChange={(e) => update("alternateDate", e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="venue" className={labelClass}>
              Preferred Venue *
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-stone-400 absolute left-3.5 top-3 pointer-events-none" />
              <select
                id="venue"
                required
                value={form.venue}
                onChange={(e) => update("venue", e.target.value)}
                className={`${inputClass} pl-10`}
              >
                {VENUES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="expectedFootfall" className={labelClass}>
                Expected Audience
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-stone-400 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  id="expectedFootfall"
                  type="number"
                  min={1}
                  max={100000}
                  value={form.expectedFootfall}
                  onChange={(e) => update("expectedFootfall", e.target.value)}
                  placeholder="e.g., 250"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="estimatedBudget" className={labelClass}>
                Est. Budget (INR)
              </label>
              <input
                id="estimatedBudget"
                type="text"
                maxLength={80}
                value={form.estimatedBudget}
                onChange={(e) => update("estimatedBudget", e.target.value)}
                placeholder="e.g., ₹10,000"
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Concept & Requirements */}
      <div className="space-y-5">
        <div className="border-b border-stone-200 pb-2.5">
          <h2 className="font-serif text-xl font-bold text-ink">Event Idea &amp; Pitch</h2>
        </div>

        <div>
          <label htmlFor="eventIdea" className={labelClass}>
            Describe Your Event Idea *
          </label>
          <textarea
            id="eventIdea"
            required
            minLength={20}
            maxLength={2500}
            rows={5}
            value={form.eventIdea}
            onChange={(e) => update("eventIdea", e.target.value)}
            placeholder="Share the concept, flow, target audience, what makes it exciting, and how students can participate..."
            className={inputClass}
          />
          <p className="text-[11px] font-mono text-stone-400 mt-1 text-right">
            {form.eventIdea.length} / 2500
          </p>
        </div>

        <div>
          <label htmlFor="requirements" className={labelClass}>
            Equipment / Stage / Support Needed (Optional)
          </label>
          <textarea
            id="requirements"
            maxLength={1000}
            rows={3}
            value={form.requirements}
            onChange={(e) => update("requirements", e.target.value)}
            placeholder="Sound system, stage lighting, microphones, photography coverage, seating, guest speaker travel..."
            className={inputClass}
          />
        </div>
      </div>

      {/* 4. Contact Information */}
      <div className="space-y-5">
        <div className="border-b border-stone-200 pb-2.5">
          <h2 className="font-serif text-xl font-bold text-ink">Proposer Contact</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label htmlFor="organizerName" className={labelClass}>
              Your Name *
            </label>
            <input
              id="organizerName"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={form.organizerName}
              onChange={(e) => update("organizerName", e.target.value)}
              placeholder="Full name"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="organizerEmail" className={labelClass}>
              Institute / Contact Email *
            </label>
            <input
              id="organizerEmail"
              type="email"
              required
              value={form.organizerEmail}
              onChange={(e) => update("organizerEmail", e.target.value)}
              placeholder="name@iiita.ac.in"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="organizerPhone" className={labelClass}>
              Phone / WhatsApp (Optional)
            </label>
            <input
              id="organizerPhone"
              type="tel"
              maxLength={20}
              value={form.organizerPhone}
              onChange={(e) => update("organizerPhone", e.target.value)}
              placeholder="+91 ..."
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Submit Bar */}
      <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/#events-timeline"
          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-stone-600 hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Timeline</span>
        </Link>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-ink text-[#FAF8F5] font-mono text-xs uppercase tracking-widest font-semibold hover:bg-stone-800 disabled:opacity-60 transition-colors shadow-xs cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{submitting ? "Submitting..." : "Submit Event Proposal"}</span>
        </button>
      </div>
    </form>
  );
}
