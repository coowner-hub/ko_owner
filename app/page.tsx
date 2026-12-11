"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, Dispatch, MouseEvent as ReactMouseEvent, ReactNode, SetStateAction } from "react";
import LineSpiral from "@/components/LineSpiral"; // change path if shadcn placed it elsewhere (e.g. "./components/LineSpiral" or "@/components/ui/LineSpiral")

type Billing = "annual" | "monthly";
type Tab = "branch" | "booking" | "staff";

const prices = {
  annual: { starter: "$29", growth: "$69", enterprise: "$149" },
  monthly: { starter: "$45", growth: "$99", enterprise: "$199" },
} as const;

const pillBase =
  "px-5 py-2 rounded-full font-body text-label-md transition-colors duration-state-change ease-state-change";
const pillOn = "bg-light-primary text-light-on-primary";
const pillOff = "text-light-on-surface-variant hover:text-light-on-surface";

const tabBase =
  "feature-tab inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-body text-label-lg transition-colors duration-state-change ease-state-change";
const tabOn = "bg-light-primary text-light-on-primary";
const tabOff = "text-light-on-surface-variant hover:text-light-on-surface";

type Tone = "secondary" | "neutral" | "success";

type Sector = {
  id: string;
  label: string;
  icon: string;
  url: string;
  live: string;
  filters: string[];
  stats: { label: string; value: string; note: string; up?: boolean }[];
  activityTitle: string;
  rows: { title: string; sub: string; tag: string; tone: Tone }[];
  meterLabel: string;
  meterPct: number;
};

const sectors: Sector[] = [
  {
    id: "salon",
    label: "Salon",
    icon: "content_cut",
    url: "admin.koowner.app/lumi-group",
    live: "4 Branches Live",
    filters: ["All Branches", "Soho Hair", "Midtown Studio"],
    stats: [
      { label: "Daily Revenue", value: "$8,420", note: "+18.4% vs last wk", up: true },
      { label: "Appointments", value: "142", note: "12 walk-ins" },
      { label: "Chair Occupancy", value: "89%", note: "24 stylists active" },
    ],
    activityTitle: "Live Branch Activity",
    rows: [
      { title: "Balayage & Gloss — Maya K.", sub: "Soho Hair • Stylist: Jordan", tag: "$240 • In Chair", tone: "secondary" },
      { title: "Keratin Smoothing — Sara L.", sub: "Midtown Studio • Stylist: Aisha", tag: "$180 • Checked In", tone: "neutral" },
      { title: "Skin Fade & Beard — Omar T.", sub: "Westside Barbers • Chair 2", tag: "$65 • Paid", tone: "success" },
    ],
    meterLabel: "Chair utilisation today",
    meterPct: 89,
  },
  {
    id: "spa",
    label: "Spa",
    icon: "spa",
    url: "admin.koowner.app/serein-wellness",
    live: "3 Spas Live",
    filters: ["All Spas", "Midtown Spa", "Lakeside Retreat"],
    stats: [
      { label: "Treatment Revenue", value: "$12,960", note: "+14.2% vs last wk", up: true },
      { label: "Bookings", value: "86", note: "9 packages redeemed" },
      { label: "Room Utilisation", value: "92%", note: "18 therapists on shift" },
    ],
    activityTitle: "Live Treatment Rooms",
    rows: [
      { title: "Deep Tissue 60m — Daniel R.", sub: "Midtown Spa • Room 04", tag: "$135 • Checked In", tone: "neutral" },
      { title: "Hot Stone Ritual — Priya N.", sub: "Lakeside Retreat • Suite 2", tag: "$210 • In Session", tone: "secondary" },
      { title: "Couples Aroma Package — Sam & Lee", sub: "Midtown Spa • Room 07", tag: "$320 • Paid", tone: "success" },
    ],
    meterLabel: "Room utilisation today",
    meterPct: 92,
  },
  {
    id: "interiors",
    label: "Interiors",
    icon: "chair",
    url: "admin.koowner.app/studio-arcline",
    live: "6 Projects Live",
    filters: ["All Projects", "Residential", "Commercial"],
    stats: [
      { label: "Pipeline Value", value: "$184K", note: "+22% vs last qtr", up: true },
      { label: "Site Visits", value: "17", note: "5 scheduled today" },
      { label: "On-Time Delivery", value: "94%", note: "11 designers active" },
    ],
    activityTitle: "Live Project Activity",
    rows: [
      { title: "3BHK Living Redesign — Mehta Residence", sub: "Residential • Phase: Civil Work", tag: "$42K • In Progress", tone: "secondary" },
      { title: "Boutique Café Fit-out — Brew & Co", sub: "Commercial • Phase: Material Sourcing", tag: "$68K • Awaiting Approval", tone: "neutral" },
      { title: "Modular Kitchen — Rao Villa", sub: "Residential • Handover 3 PM", tag: "$18K • Delivered", tone: "success" },
    ],
    meterLabel: "Milestones on track",
    meterPct: 94,
  },
];

const toneClass: Record<Tone, string> = {
  secondary: "bg-light-secondary-container text-light-on-secondary-container",
  neutral: "bg-light-surface-container text-light-on-surface",
  success: "bg-success text-on-success",
};

function SectorShowcase({ active, setActive }: { active: number; setActive: Dispatch<SetStateAction<number>> }) {
  const [hovered, setHovered] = useState(false);
  const [picked, setPicked] = useState(false);

  // Auto-rotate through sectors until the visitor hovers or picks one
  useEffect(() => {
    if (hovered || picked) return;
    const timer = setInterval(() => setActive((i) => (i + 1) % sectors.length), 5000);
    return () => clearInterval(timer);
  }, [hovered, picked]);

  const s = sectors[active];

  return (
    <div
      className="flex flex-col gap-4"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <style>{`
        @keyframes koSectorIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .ko-sector-in { animation: koSectorIn 420ms ease both; }
        @media (prefers-reduced-motion: reduce) { .ko-sector-in { animation: none; } }
      `}</style>

      {/* Sector switcher */}
      <div
        role="tablist"
        aria-label="Business type"
        className="self-start inline-flex items-center gap-1.5 p-1.5 rounded-full bg-light-surface border border-light-outline-variant shadow-sm"
      >
        {sectors.map((sec, i) => (
          <button
            key={sec.id}
            role="tab"
            type="button"
            id={`sector-tab-${sec.id}`}
            aria-selected={i === active}
            aria-controls="sector-panel"
            onClick={() => {
              setActive(i);
              setPicked(true);
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-body text-label-md transition-colors duration-state-change ease-state-change ${
              i === active ? "bg-light-primary text-light-on-primary" : "text-light-on-surface-variant hover:text-light-on-surface"
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">{sec.icon}</span>
            <span>{sec.label}</span>
          </button>
        ))}
      </div>

      {/* Dashboard card */}
      <div
        id="sector-panel"
        role="tabpanel"
        aria-labelledby={`sector-tab-${s.id}`}
        className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest shadow-lg overflow-hidden"
      >
        <div className="bg-brand-navy text-dark-on-surface px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">admin_panel_settings</span>
            <span className="font-mono text-mono-sm text-dark-on-surface truncate">{s.url}</span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-success text-on-success font-body text-label-sm shrink-0">
            {s.live}
          </span>
        </div>

        <div key={s.id} className="ko-sector-in p-5 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {s.filters.map((f, i) => (
                <span
                  key={f}
                  className={`px-3 py-1 rounded-full font-body text-label-md ${
                    i === 0 ? "bg-light-primary text-light-on-primary" : "bg-light-surface-container text-light-on-surface-variant"
                  }`}
                >
                  {f}
                </span>
              ))}
            </div>
            <span className="font-body text-body-sm text-light-on-surface-variant">Today, Dec 8</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {s.stats.map((st) => (
              <div key={st.label} className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
                <span className="font-body text-body-sm text-light-on-surface-variant">{st.label}</span>
                <span className="font-headline text-headline-md text-light-on-surface tabular-nums">{st.value}</span>
                <span className={`font-body text-label-sm tabular-nums ${st.up ? "text-light-primary" : "text-light-on-surface-variant"}`}>{st.note}</span>
              </div>
            ))}
          </div>

          {/* Progress meter */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between font-body text-label-sm text-light-on-surface-variant">
              <span>{s.meterLabel}</span>
              <span className="tabular-nums text-light-on-surface">{s.meterPct}%</span>
            </div>
            <div
              className="h-2 rounded-full bg-light-surface-container overflow-hidden"
              role="progressbar"
              aria-valuenow={s.meterPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={s.meterLabel}
            >
              <div className="h-full rounded-full bg-light-primary transition-all duration-700" style={{ width: `${s.meterPct}%` }} />
            </div>
          </div>

          <div className="rounded-md border border-light-outline-variant divide-y divide-light-outline-variant">
            <div className="px-4 py-2.5 bg-light-surface-container flex items-center justify-between">
              <span className="font-body text-label-md text-light-on-surface">{s.activityTitle}</span>
              <span className="font-body text-label-sm text-light-primary shrink-0">Synced 2s ago</span>
            </div>
            {s.rows.map((r) => (
              <div key={r.title} className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex flex-col min-w-0">
                  <span className="font-body text-label-lg text-light-on-surface">{r.title}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">{r.sub}</span>
                </div>
                <span className={`px-2.5 py-1 rounded-full font-body text-label-sm tabular-nums shrink-0 ${toneClass[r.tone]}`}>{r.tag}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Themed "Built for every business" section ---------- */

type Theme = {
  id: "salon" | "spa" | "interiors";
  label: string;
  tagline: string;
  icon: string;
  accent: string;
  tint: string;
  title: string;
  blurb: string;
  features: { icon: string; text: string }[];
  metric: { value: string; label: string };
};

const themes: Theme[] = [
  {
    id: "salon",
    label: "Salons",
    tagline: "Hair, beauty & barbershops",
    icon: "content_cut",
    accent: "#027E7E",
    tint: "#E6F3F2",
    title: "Maximise every chair, every hour",
    blurb:
      "Online booking, walk-in queues, stylist commissions, and retail inventory in one workspace, across every location you own.",
    features: [
      { icon: "calendar_month", text: "Smart booking & walk-in queue" },
      { icon: "payments", text: "Split-tender POS & tips" },
      { icon: "percent", text: "Stylist commission tiers" },
      { icon: "inventory_2", text: "Colour & retail stock control" },
    ],
    metric: { value: "-52%", label: "fewer no-shows with automated reminders" },
  },
  {
    id: "spa",
    label: "Spas",
    tagline: "Day spas & wellness retreats",
    icon: "spa",
    accent: "#4F8A6F",
    tint: "#E8F2EC",
    title: "Deliver a seamless guest experience in every room",
    blurb:
      "Room-aware scheduling, therapist rosters, packages, and memberships keep every treatment on time and free of double-bookings.",
    features: [
      { icon: "meeting_room", text: "Room & resource scheduling" },
      { icon: "card_membership", text: "Packages & memberships" },
      { icon: "groups", text: "Therapist rosters & rotas" },
      { icon: "assignment", text: "Digital intake & consent forms" },
    ],
    metric: { value: "92%", label: "average treatment-room utilisation" },
  },
  {
    id: "interiors",
    label: "Interiors",
    tagline: "Design studios & fit-out firms",
    icon: "chair",
    accent: "#B5653A",
    tint: "#F8ECE4",
    title: "From concept to handover, fully tracked",
    blurb:
      "Quotes, site visits, vendor orders, and milestone billing managed project by project, so nothing slips between design and delivery.",
    features: [
      { icon: "request_quote", text: "Quotes & BOQ builder" },
      { icon: "pin_drop", text: "Site visit scheduling" },
      { icon: "local_shipping", text: "Vendor & material orders" },
      { icon: "receipt_long", text: "Milestone-based invoicing" },
    ],
    metric: { value: "94%", label: "projects delivered on time" },
  },
];

function SalonVisual({ accent }: { accent: string }) {
  const rows = [
    { time: "09:00", who: "Jordan", svc: "Balayage & Gloss", state: "In Chair", w: "78%" },
    { time: "10:30", who: "Aisha", svc: "Keratin Smoothing", state: "Next up", w: "52%" },
    { time: "11:15", who: "Devon", svc: "Skin Fade & Beard", state: "Walk-in", w: "34%" },
    { time: "12:00", who: "Maya", svc: "Cut & Blow-dry", state: "Booked", w: "46%" },
  ];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-headline text-title-lg text-light-on-surface">Today&rsquo;s Chair Schedule</span>
        <span className="font-body text-label-sm text-light-on-surface-variant">Soho Hair • 8 chairs</span>
      </div>
      {rows.map((r) => (
        <div key={r.time} className="flex items-center gap-3 p-3 rounded-md bg-light-surface border border-light-outline-variant">
          <span className="font-mono text-mono-sm text-light-on-surface-variant w-12 shrink-0">{r.time}</span>
          <div className="flex-1 min-w-0 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-label-lg text-light-on-surface truncate">{r.svc}</span>
              <span className="font-body text-label-sm text-light-on-surface-variant shrink-0">{r.who}</span>
            </div>
            <div className="h-1.5 rounded-full bg-light-surface-container overflow-hidden">
              <div className="h-full rounded-full" style={{ width: r.w, background: accent }} />
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full font-body text-label-sm shrink-0 text-white" style={{ background: accent }}>
            {r.state}
          </span>
        </div>
      ))}
    </div>
  );
}

function SpaVisual({ accent }: { accent: string }) {
  const rooms = [
    { name: "Room 01", note: "Hot Stone • 32 min left", s: "busy" },
    { name: "Room 02", note: "Ready for next guest", s: "free" },
    { name: "Room 03", note: "Deep Tissue • 12 min left", s: "busy" },
    { name: "Room 04", note: "Turnover cleaning", s: "clean" },
    { name: "Suite A", note: "Couples Aroma • starts 2:30", s: "busy" },
    { name: "Suite B", note: "Ready for next guest", s: "free" },
  ];
  const label = { busy: "In session", free: "Available", clean: "Cleaning" } as const;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-headline text-title-lg text-light-on-surface">Treatment Room Board</span>
        <span className="font-body text-label-sm text-light-on-surface-variant">Midtown Spa • live</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {rooms.map((r) => (
          <div
            key={r.name}
            className="p-3 rounded-md border flex flex-col gap-2"
            style={
              r.s === "busy"
                ? { background: accent, borderColor: accent, color: "#fff" }
                : { background: "var(--ko-card, #fff)", borderColor: "rgba(0,0,0,0.12)" }
            }
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-label-lg">{r.name}</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {r.s === "busy" ? "self_improvement" : r.s === "free" ? "check_circle" : "cleaning_services"}
              </span>
            </div>
            <span className="font-body text-label-sm opacity-90">{label[r.s as keyof typeof label]}</span>
            <span className="font-body text-body-sm opacity-80">{r.note}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function InteriorsVisual({ accent }: { accent: string }) {
  const cols = [
    { name: "Design", cards: [{ p: "Mehta Residence", t: "3BHK living redesign", pct: 35 }] },
    { name: "Procurement", cards: [{ p: "Brew & Co", t: "Café fit-out materials", pct: 58 }, { p: "Nair Penthouse", t: "Italian marble order", pct: 44 }] },
    { name: "Execution", cards: [{ p: "Rao Villa", t: "Modular kitchen install", pct: 91 }] },
  ];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-headline text-title-lg text-light-on-surface">Project Pipeline</span>
        <span className="font-body text-label-sm text-light-on-surface-variant">6 live projects • $184K</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {cols.map((c) => (
          <div key={c.name} className="rounded-md bg-light-surface-container p-2.5 flex flex-col gap-2">
            <span className="font-body text-label-md text-light-on-surface-variant px-1">{c.name}</span>
            {c.cards.map((k) => (
              <div key={k.p} className="p-3 rounded-md bg-light-surface border border-light-outline-variant flex flex-col gap-2">
                <span className="font-body text-label-lg text-light-on-surface">{k.p}</span>
                <span className="font-body text-body-sm text-light-on-surface-variant">{k.t}</span>
                <div className="h-1.5 rounded-full bg-light-surface-container overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${k.pct}%`, background: accent }} />
                </div>
                <span className="font-body text-label-sm tabular-nums" style={{ color: accent }}>{k.pct}% complete</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function SectorExplorer() {
  const [idx, setIdx] = useState(0);
  const t = themes[idx];

  return (
    <section id="sectors" className="bg-light-surface py-16 lg:py-20 px-4 md:px-6 border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto flex flex-col gap-10">
        <div className="text-center max-w-2xl mx-auto flex flex-col gap-3">
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
            One Platform, Built for the Way Your Business Works
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            Select your industry to preview the workflows, dashboards, and metrics configured for your business.
          </p>
        </div>

        {/* Sector cards */}
        <div role="tablist" aria-label="Industries" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {themes.map((th, i) => {
            const on = i === idx;
            return (
              <button
                key={th.id}
                role="tab"
                type="button"
                id={`theme-tab-${th.id}`}
                aria-selected={on}
                aria-controls="theme-panel"
                onClick={() => setIdx(i)}
                className="text-left rounded-lg border p-4 flex items-center gap-3 transition-all duration-state-change ease-state-change hover:shadow-md"
                style={
                  on
                    ? { background: th.accent, borderColor: th.accent, color: "#fff" }
                    : { background: th.tint, borderColor: "transparent" }
                }
              >
                <span
                  className="inline-flex items-center justify-center w-11 h-11 rounded-full shrink-0"
                  style={on ? { background: "rgba(255,255,255,0.2)" } : { background: th.accent, color: "#fff" }}
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">{th.icon}</span>
                </span>
                <span className="flex flex-col">
                  <span className={`font-headline text-title-md ${on ? "" : "text-light-on-surface"}`}>{th.label}</span>
                  <span className={`font-body text-body-sm ${on ? "opacity-90" : "text-light-on-surface-variant"}`}>{th.tagline}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Themed panel */}
        <div
          id="theme-panel"
          role="tabpanel"
          aria-labelledby={`theme-tab-${t.id}`}
          key={t.id}
          className="ko-sector-in rounded-xl border border-light-outline-variant p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          style={{ background: t.tint }}
        >
          <div className="lg:col-span-5 flex flex-col gap-5">
            <h3 className="font-headline text-headline-md text-light-on-surface text-balance">{t.title}</h3>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{t.blurb}</p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {t.features.map((f) => (
                <li key={f.text} className="flex items-center gap-2.5 p-3 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-sm text-light-on-surface">
                  <span className="material-symbols-outlined text-title-md shrink-0" style={{ color: t.accent }} aria-hidden="true">{f.icon}</span>
                  <span>{f.text}</span>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-4 pt-1">
              <span className="font-headline text-display-lg-mobile tabular-nums" style={{ color: t.accent }}>{t.metric.value}</span>
              <span className="font-body text-body-sm text-light-on-surface-variant max-w-[12rem]">{t.metric.label}</span>
            </div>

            <a
              href="#demo"
              className="self-start inline-flex items-center gap-2 px-5 py-3 rounded font-body text-label-lg text-white transition-opacity hover:opacity-90"
              style={{ background: t.accent }}
            >
              <span>Explore {t.label} features</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
            </a>
          </div>

          <div className="lg:col-span-7 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm">
            {t.id === "salon" && <SalonVisual accent={t.accent} />}
            {t.id === "spa" && <SpaVisual accent={t.accent} />}
            {t.id === "interiors" && <InteriorsVisual accent={t.accent} />}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Themed hero backdrop (changes with the active sector) ---------- */

const backdropTheme: Record<string, { bg: string; accent: string }> = {
  salon: { bg: "linear-gradient(135deg,#D9EFED 0%,#F6FBFA 55%,#E3F2F0 100%)", accent: "#027E7E" },
  spa: { bg: "linear-gradient(135deg,#E1EFE7 0%,#F8FBF9 55%,#E8F2EC 100%)", accent: "#4F8A6F" },
  interiors: { bg: "linear-gradient(135deg,#F6E6DA 0%,#FDF9F5 55%,#F8ECE4 100%)", accent: "#B5653A" },
};

const backdropIcons: Record<string, { icon: string; top: string; left: string; size: number; rot: number; delay: number }[]> = {
  salon: [
    { icon: "content_cut", top: "6%", left: "2%", size: 92, rot: -20, delay: 0 },
    { icon: "brush", top: "64%", left: "5%", size: 72, rot: 15, delay: 1.2 },
    { icon: "face_retouching_natural", top: "10%", left: "47%", size: 68, rot: 8, delay: 2 },
    { icon: "auto_awesome", top: "82%", left: "46%", size: 56, rot: 0, delay: 0.6 },
    { icon: "dry", top: "48%", left: "93%", size: 80, rot: -12, delay: 1.8 },
  ],
  spa: [
    { icon: "spa", top: "8%", left: "3%", size: 92, rot: -10, delay: 0 },
    { icon: "water_drop", top: "66%", left: "6%", size: 68, rot: 0, delay: 1.4 },
    { icon: "self_improvement", top: "10%", left: "46%", size: 72, rot: 6, delay: 2.2 },
    { icon: "local_florist", top: "82%", left: "45%", size: 60, rot: 14, delay: 0.8 },
    { icon: "air", top: "46%", left: "93%", size: 76, rot: 0, delay: 1.6 },
  ],
  interiors: [
    { icon: "chair", top: "8%", left: "3%", size: 92, rot: -8, delay: 0 },
    { icon: "palette", top: "66%", left: "5%", size: 70, rot: 12, delay: 1.3 },
    { icon: "straighten", top: "10%", left: "46%", size: 68, rot: -14, delay: 2 },
    { icon: "weekend", top: "82%", left: "44%", size: 66, rot: 0, delay: 0.7 },
    { icon: "design_services", top: "48%", left: "93%", size: 76, rot: 10, delay: 1.7 },
  ],
};

function SectorBackdrop({ id }: { id: string }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
      <style>{`
        @keyframes koFloat { 0%,100% { transform: translateY(0) rotate(var(--r)); } 50% { transform: translateY(-14px) rotate(var(--r)); } }
        .ko-float { animation: koFloat 9s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .ko-float { animation: none; } }
      `}</style>

      {Object.keys(backdropTheme).map((key) => {
        const th = backdropTheme[key];
        return (
          <div
            key={key}
            className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
            style={{ opacity: id === key ? 1 : 0, background: th.bg }}
          >
            {key === "salon" && (
              <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="koSalonLines" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                    <line x1="0" y1="0" x2="0" y2="30" stroke={th.accent} strokeWidth="1" opacity="0.14" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#koSalonLines)" />
              </svg>
            )}

            {key === "spa" && (
              <>
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="koSpaArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={th.accent} stopOpacity="0.22" />
                      <stop offset="100%" stopColor={th.accent} stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <g stroke={th.accent} strokeWidth="1" strokeDasharray="4 8" opacity="0.2">
                    <line x1="0" y1="520" x2="1200" y2="520" />
                    <line x1="0" y1="600" x2="1200" y2="600" />
                  </g>
                  <path d="M0,620 C150,600 220,560 320,570 S520,500 620,490 S820,440 920,420 S1120,380 1200,360 L1200,700 L0,700 Z" fill="url(#koSpaArea)" />
                  <path d="M0,620 C150,600 220,560 320,570 S520,500 620,490 S820,440 920,420 S1120,380 1200,360" fill="none" stroke={th.accent} strokeWidth="2.5" strokeLinecap="round" opacity="0.4" />
                  {[[320, 570], [620, 490], [920, 420], [1200, 360]].map(([cx, cy]) => (
                    <circle key={cx} cx={cx} cy={cy} r="6" fill="#fff" stroke={th.accent} strokeWidth="2.5" opacity="0.7" />
                  ))}
                </svg>
                {[
                  { icon: "trending_up", text: "+14.2% revenue", top: "86%", left: "34%", delay: 0.4 },
                  { icon: "event_available", text: "Booking confirmed", top: "3%", left: "30%", delay: 1.6 },
                  { icon: "redeem", text: "Package redeemed", top: "90%", left: "62%", delay: 2.4 },
                ].map((c) => (
                  <span
                    key={c.text}
                    className="ko-float absolute inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-body text-label-sm select-none"
                    style={
                      {
                        top: c.top,
                        left: c.left,
                        color: th.accent,
                        background: "rgba(255,255,255,0.75)",
                        border: `1px solid ${th.accent}40`,
                        animationDelay: `${c.delay}s`,
                        "--r": "0deg",
                      } as CSSProperties
                    }
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">{c.icon}</span>
                    {c.text}
                  </span>
                ))}
              </>
            )}

            {key === "interiors" && (
              <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="koGridSm" width="32" height="32" patternUnits="userSpaceOnUse">
                    <path d="M 32 0 L 0 0 0 32" fill="none" stroke={th.accent} strokeWidth="0.6" opacity="0.14" />
                  </pattern>
                  <pattern id="koGridLg" width="160" height="160" patternUnits="userSpaceOnUse">
                    <rect width="160" height="160" fill="url(#koGridSm)" />
                    <path d="M 160 0 L 0 0 0 160" fill="none" stroke={th.accent} strokeWidth="1.2" opacity="0.2" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#koGridLg)" />
              </svg>
            )}

            {backdropIcons[key].map((ic) => (
              <span
                key={ic.icon}
                className="material-symbols-outlined ko-float absolute select-none"
                style={
                  {
                    top: ic.top,
                    left: ic.left,
                    fontSize: ic.size,
                    color: th.accent,
                    opacity: 0.15,
                    animationDelay: `${ic.delay}s`,
                    "--r": `${ic.rot}deg`,
                  } as CSSProperties
                }
              >
                {ic.icon}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}

const heroCopy: Record<string, { badge: string; headline: string; body: string; checks: [string, string] }> = {
  salon: {
    badge: "Built for Multi-Location Salons & Barbershops",
    headline: "One Command Centre for Every Salon Location You Run",
    body: "Book a live demo, select your plan, and activate your dedicated Koowner admin portal. Manage bookings, point of sale, staff commissions, and revenue across every location from a single dashboard.",
    checks: ["Admin access activated instantly after payment", "Complimentary client & data migration"],
  },
  spa: {
    badge: "Built for Day Spas, Wellness Centres & Retreats",
    headline: "One Command Centre for Every Spa and Treatment Room",
    body: "Book a live demo, select your plan, and activate your dedicated Koowner admin portal. Manage room scheduling, therapist rosters, packages, and memberships across every location from a single dashboard.",
    checks: ["Room-aware scheduling with zero double-bookings", "Complimentary guest & package migration"],
  },
  interiors: {
    badge: "Built for Interior Design & Fit-out Studios",
    headline: "One Command Centre for Every Interior Project You Deliver",
    body: "Book a live demo, select your plan, and activate your dedicated Koowner admin portal. Manage quotes, site visits, vendor orders, and milestone billing across every project from a single dashboard.",
    checks: ["From quote to handover in one workspace", "Complimentary project & client migration"],
  },
};

/* ---------- Interactive effects ---------- */

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Thin gradient bar at the very top that fills as you scroll */
function ScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setP(h > 0 ? Math.min(1, window.scrollY / h) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div aria-hidden="true" className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none">
      <div
        className="h-full origin-left"
        style={{ transform: `scaleX(${p})`, background: "linear-gradient(90deg,#027E7E,#78D6D5,#B5653A)" }}
      />
    </div>
  );
}

/** True once the element has scrolled into view */
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

/** Number that counts up when it scrolls into view */
function CountUp({ to, decimals = 0, suffix = "", duration = 1600 }: { to: number; decimals?: number; suffix?: string; duration?: number }) {
  const [ref, seen] = useInView<HTMLSpanElement>();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!seen) return;
    if (prefersReducedMotion()) {
      setV(to);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / duration);
      setV(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, to, duration]);
  return (
    <span ref={ref}>
      {v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}

/** Card that tilts in 3D toward the cursor with a moving glare */
function TiltArticle({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const move = (e: ReactMouseEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg) translateY(-4px)`;
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  return (
    <article
      ref={ref}
      onMouseMove={move}
      onMouseLeave={leave}
      className={`${className} group relative`}
      style={{ transition: "transform 220ms ease-out", willChange: "transform" }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: "radial-gradient(320px circle at var(--gx,50%) var(--gy,50%), rgba(120,214,213,0.22), transparent 60%)" }}
      />
      {children}
    </article>
  );
}

/** Link that is gently pulled toward the cursor */
function MagneticLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const move = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
    const dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
    el.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  return (
    <a
      ref={ref}
      href={href}
      onMouseMove={move}
      onMouseLeave={leave}
      className={className}
      style={{ transition: "transform 180ms ease-out, background-color 200ms ease" }}
    >
      {children}
    </a>
  );
}

const marqueeItems = [
  { icon: "calendar_month", t: "Online Booking" },
  { icon: "meeting_room", t: "Room Scheduling" },
  { icon: "pin_drop", t: "Site Visits" },
  { icon: "payments", t: "POS & Payments" },
  { icon: "percent", t: "Staff Commissions" },
  { icon: "card_membership", t: "Memberships" },
  { icon: "request_quote", t: "Quotes & BOQ" },
  { icon: "inventory_2", t: "Stock Control" },
  { icon: "insights", t: "Branch Analytics" },
  { icon: "local_shipping", t: "Vendor Orders" },
];

/** Infinite scrolling ribbon of platform capabilities */
function FeatureMarquee() {
  const row = [...marqueeItems, ...marqueeItems];
  return (
    <section aria-label="Platform capabilities" className="bg-brand-navy text-dark-on-surface py-4 overflow-hidden border-b border-dark-outline-variant">
      <style>{`
        @keyframes koMarquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .ko-marquee { animation: koMarquee 45s linear infinite; width: max-content; }
        .ko-marquee:hover { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .ko-marquee { animation: none; } }
      `}</style>
      <div className="ko-marquee flex items-center">
        {row.map((m, i) => (
          <span key={i} className="inline-flex items-center gap-2 pr-8 font-body text-label-lg whitespace-nowrap">
            <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">{m.icon}</span>
            {m.t}
            <span aria-hidden="true" className="pl-6 text-dark-primary opacity-60">✦</span>
          </span>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const [billing, setBilling] = useState<Billing>("annual");
  const [tab, setTab] = useState<Tab>("branch");
  const [sent, setSent] = useState(false);
  const [heroSector, setHeroSector] = useState(0);
  const copy = heroCopy[sectors[heroSector].id];

  return (
<div className="min-h-[1024px] flex flex-col">
    <ScrollProgress />

    
    <div className="bg-brand-navy text-dark-on-surface py-2.5 px-4">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-3 text-center">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-promo text-on-promo font-body text-label-sm uppercase tracking-wide">Launch Offer</span>
        <p className="font-body text-body-sm text-dark-on-surface">
          Save 35% on annual plans. Your admin portal is activated instantly after your demo and payment.
        </p>
        <a href="#pricing" className="font-body text-label-md text-dark-primary underline hover:text-dark-on-surface transition-colors duration-state-change ease-state-change">
          View Deals
        </a>
      </div>
    </div>

    
    <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-18 py-3.5 flex items-center justify-between gap-6">
        <a href="#" className="inline-flex items-center gap-2.5 shrink-0">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-primary text-light-on-primary">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">content_cut</span>
          </span>
          <span className="font-headline text-title-lg text-light-on-surface tracking-tight">Koowner</span>
        </a>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8">
          <a href="#features" className="font-body text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change ease-state-change">Features</a>
          <a href="#pricing" className="font-body text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change ease-state-change">Pricing</a>
          <a href="#how-it-works" className="font-body text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change ease-state-change">How It Works</a>
          <a href="#stories" className="font-body text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change ease-state-change">Stories</a>
          <a href="#faq" className="font-body text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change ease-state-change">FAQ</a>
        </nav>

        <div className="flex items-center gap-3">
          <a href="#demo" className="hidden sm:inline-flex items-center px-4 py-2 rounded font-body text-label-lg text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change">
            Admin Login
          </a>
          
          <a href="#demo" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-brand-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change">
            <span>Request Live Demo</span>
          </a>
        </div>
      </div>
    </header>

    <main className="flex-1">

      
      <section
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
          e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
        }}
        className="relative overflow-hidden bg-light-surface-container-low py-12 lg:py-20 px-4 md:px-6 border-b border-light-outline-variant"
      >
        <SectorBackdrop id={sectors[heroSector].id} />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 pointer-events-none"
          style={{ background: "radial-gradient(380px circle at var(--mx, 70%) var(--my, 30%), rgba(255,255,255,0.7), transparent 70%)" }}
        />
        <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">

          
          <div key={sectors[heroSector].id} className="ko-sector-in lg:col-span-6 flex flex-col items-start gap-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-body text-label-md">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">{sectors[heroSector].icon}</span>
              <span>{copy.badge}</span>
            </span>

            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              {copy.headline}
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
              {copy.body}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              
              <MagneticLink href="#demo" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-brand-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">calendar_month</span>
                <span>Request Live Demo</span>
              </MagneticLink>

              
              <a href="#pricing" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded border border-light-outline-variant bg-light-surface text-light-primary font-body text-label-lg hover:bg-light-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change">
                <span>View Pricing Plans</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2">
              <div className="inline-flex items-center gap-1.5 text-light-on-surface-variant font-body text-body-sm">
                <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check_circle</span>
                <span>{copy.checks[0]}</span>
              </div>
              <div className="inline-flex items-center gap-1.5 text-light-on-surface-variant font-body text-body-sm">
                <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check_circle</span>
                <span>{copy.checks[1]}</span>
              </div>
            </div>
          </div>

          
          <div className="lg:col-span-6">
            <SectorShowcase active={heroSector} setActive={setHeroSector} />
          </div>

        </div>
      </section>

      
      <FeatureMarquee />

      <SectorExplorer />

      <section className="bg-light-surface py-10 px-4 md:px-6 border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8">
          <p className="font-body text-title-md text-light-on-surface-variant text-center lg:text-left">
            Trusted by 1,200+ salons, spas, and interior studios worldwide
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 w-full lg:w-auto">
            <div className="flex flex-col items-center lg:items-start">
              <span className="font-headline text-headline-md text-light-primary tabular-nums"><CountUp to={1200} suffix="+" /></span>
              <span className="font-body text-body-sm text-light-on-surface-variant">Active Businesses</span>
            </div>
            <div className="flex flex-col items-center lg:items-start">
              <span className="font-headline text-headline-md text-light-primary tabular-nums"><CountUp to={4800} suffix="+" /></span>
              <span className="font-body text-body-sm text-light-on-surface-variant">Locations &amp; Projects</span>
            </div>
            <div className="flex flex-col items-center lg:items-start">
              <span className="font-headline text-headline-md text-light-primary tabular-nums"><CountUp to={99.98} decimals={2} suffix="%" /></span>
              <span className="font-body text-body-sm text-light-on-surface-variant">Admin Uptime</span>
            </div>
            <div className="flex flex-col items-center lg:items-start">
              <span className="font-headline text-headline-md text-light-primary tabular-nums"><CountUp to={4.9} decimals={1} suffix=" / 5" /></span>
              <span className="font-body text-body-sm text-light-on-surface-variant">Owner Rating</span>
            </div>
          </div>
        </div>
      </section>

      
      <section id="pricing" className="bg-light-surface py-16 lg:py-20 px-4 md:px-6">
        <div className="max-w-7xl mx-auto flex flex-col gap-12">
          <div className="text-center max-w-2xl mx-auto flex flex-col items-center gap-4">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Simple Plans for Every Stage of Growth
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Transparent pricing with no booking commissions or hidden fees. Start with a live demo, or subscribe and go live straight away.
            </p>

            
            <div className="inline-flex items-center gap-2 p-1.5 rounded-full bg-light-surface-container mt-2" role="group" aria-label="Billing frequency">
              <button type="button" id="btn-annual" className={`${pillBase} ${billing === 'annual' ? pillOn : pillOff}`} onClick={() => setBilling('annual')}>
                <span>Annual (Save 35%)</span>
              </button>
              <button type="button" id="btn-monthly" className={`${pillBase} ${billing === 'monthly' ? pillOn : pillOff}`} onClick={() => setBilling('monthly')}>
                <span>Monthly</span>
              </button>
            </div>
          </div>

          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">

            
            <TiltArticle className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-7 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-headline text-headline-md text-light-on-surface">Starter</h3>
                  <span className="px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant font-body text-label-sm">1 Location</span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  For independent salons, boutique spas, and small design studios getting started.
                </p>

                <div className="flex items-center gap-2 pt-2">
                  <span className="font-body text-body-md text-light-on-surface-variant line-through tabular-nums" style={{ display: billing === 'annual' ? 'inline' : 'none' }}>$45</span>
                  <span className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">{prices[billing].starter}</span>
                  <span className="font-body text-body-md text-light-on-surface-variant">/mo</span>
                </div>

                <ul className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant">
                  <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check</span>
                    <span>Dedicated admin dashboard</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check</span>
                    <span>Up to 8 staff profiles with scheduling</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check</span>
                    <span>Online booking, quotes &amp; POS checkout</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check</span>
                    <span>Client records &amp; email reminders</span>
                  </li>
                </ul>
              </div>

              <footer className="flex flex-col gap-3 pt-2">
                <a href="#demo" className="w-full inline-flex items-center justify-center px-5 py-3 rounded border border-light-primary bg-light-surface text-light-primary font-body text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change">
                  <span>Choose Starter &amp; Pay</span>
                </a>
                <a href="#demo" className="text-center font-body text-label-md text-light-on-surface-variant hover:text-light-primary">
                  Or request a live demo
                </a>
              </footer>
            </TiltArticle>

            
            <TiltArticle className="rounded-lg border-2 border-light-primary bg-light-surface-container-lowest shadow-md overflow-hidden flex flex-col justify-between">
              <div className="bg-light-primary text-light-on-primary py-2 px-4 text-center">
                <span className="font-body text-label-md uppercase tracking-wider">Most Popular • Save 35%</span>
              </div>

              <div className="p-7 flex-1 flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-headline text-headline-md text-light-on-surface">Growth Chain</h3>
                    <span className="px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-body text-label-sm">Up to 5 Locations</span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    For growing salon groups, wellness operators, and multi-site design studios.
                  </p>

                  <div className="flex items-center gap-2 pt-2">
                    <span className="font-body text-body-md text-light-on-surface-variant line-through tabular-nums" style={{ display: billing === 'annual' ? 'inline' : 'none' }}>$109</span>
                    <span className="font-headline text-display-lg-mobile lg:text-display-lg text-light-primary tabular-nums">{prices[billing].growth}</span>
                    <span className="font-body text-body-md text-light-on-surface-variant">/mo</span>
                  </div>

                  <ul className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant">
                    <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                      <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check</span>
                      <span>Consolidated multi-location dashboard</span>
                    </li>
                    <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                      <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check</span>
                      <span>Unlimited staff, chairs, rooms &amp; project teams</span>
                    </li>
                    <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                      <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check</span>
                      <span>Automated SMS &amp; WhatsApp reminders</span>
                    </li>
                    <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                      <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check</span>
                      <span>Staff commissions, tips &amp; payroll export</span>
                    </li>
                    <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                      <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check</span>
                      <span>Memberships, packages &amp; gift cards</span>
                    </li>
                  </ul>
                </div>

                <footer className="flex flex-col gap-3 pt-2">
                  <a href="#demo" className="w-full inline-flex items-center justify-center px-5 py-3.5 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-brand-purple transition-colors duration-state-change ease-state-change">
                    <span>Choose Growth &amp; Pay</span>
                  </a>
                  <a href="#demo" className="text-center font-body text-label-md text-light-primary hover:underline">
                    Book a 15-min live demo first
                  </a>
                </footer>
              </div>
            </TiltArticle>

            
            <TiltArticle className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-7 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-headline text-headline-md text-light-on-surface">Enterprise Group</h3>
                  <span className="px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant font-body text-label-sm">Unlimited</span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  White-label control and enterprise support for franchises, wellness groups, and multi-city design firms.
                </p>

                <div className="flex items-center gap-2 pt-2">
                  <span className="font-body text-body-md text-light-on-surface-variant line-through tabular-nums" style={{ display: billing === 'annual' ? 'inline' : 'none' }}>$229</span>
                  <span className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">{prices[billing].enterprise}</span>
                  <span className="font-body text-body-md text-light-on-surface-variant">/mo</span>
                </div>

                <ul className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant">
                  <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check</span>
                    <span>Unlimited locations &amp; franchise rollups</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check</span>
                    <span>White-label portal on your custom domain</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check</span>
                    <span>Role-based permissions by location</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check</span>
                    <span>Dedicated onboarding manager &amp; API access</span>
                  </li>
                </ul>
              </div>

              <footer className="flex flex-col gap-3 pt-2">
                <a href="#demo" className="w-full inline-flex items-center justify-center px-5 py-3 rounded border border-light-primary bg-light-surface text-light-primary font-body text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change">
                  <span>Choose Enterprise &amp; Pay</span>
                </a>
                <a href="#demo" className="text-center font-body text-label-md text-light-on-surface-variant hover:text-light-primary">
                  Schedule an enterprise rollout call
                </a>
              </footer>
            </TiltArticle>

          </div>
        </div>
      </section>

      
      <section id="features" className="bg-light-surface-container-low py-16 lg:py-20 px-4 md:px-6 border-y border-light-outline-variant">
        <div className="max-w-7xl mx-auto flex flex-col gap-10">
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-3">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Everything You Need to Run Your Business, in One Workspace
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Purpose-built tools that replace disconnected spreadsheets, standalone POS systems, project trackers, and manual commission sheets.
            </p>
          </div>

          
          <div className="flex flex-col items-center gap-8">
            <div role="tablist" aria-label="Platform capabilities" className="inline-flex flex-wrap justify-center items-center gap-2 p-1.5 rounded-full bg-light-surface border border-light-outline-variant">
              <button role="tab" id="tab-branch" aria-selected={tab === 'branch'} aria-controls="panel-branch" tabIndex={tab === 'branch' ? 0 : -1} onClick={() => setTab('branch')} className={`${tabBase} ${tab === 'branch' ? tabOn : tabOff}`}>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">storefront</span>
                <span>Multi-Location Control</span>
              </button>
              <button role="tab" id="tab-booking" aria-selected={tab === 'booking'} aria-controls="panel-booking" tabIndex={tab === 'booking' ? 0 : -1} onClick={() => setTab('booking')} className={`${tabBase} ${tab === 'booking' ? tabOn : tabOff}`}>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">calendar_month</span>
                <span>Smart Booking &amp; POS</span>
              </button>
              <button role="tab" id="tab-staff" aria-selected={tab === 'staff'} aria-controls="panel-staff" tabIndex={tab === 'staff' ? 0 : -1} onClick={() => setTab('staff')} className={`${tabBase} ${tab === 'staff' ? tabOn : tabOff}`}>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">groups</span>
                <span>Staff &amp; Commissions</span>
              </button>
            </div>

            
            <div role="tabpanel" id="panel-branch" aria-labelledby="tab-branch" tabIndex={0} hidden={tab !== 'branch'} className={`feature-panel ${tab === 'branch' ? '' : 'hidden'} w-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center`}>
              <div className="lg:col-span-6 flex flex-col gap-5">
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Real-time visibility across every location and project
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Whether you operate two salons, fifteen spas, or thirty active interior projects, a single admin login consolidates revenue, inventory, project status, and manager permissions.
                </p>
                <ul className="flex flex-col gap-3">
                  <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">check_circle</span>
                    <span>Instant switching between locations and projects</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">check_circle</span>
                    <span>Centralised service menus, price lists &amp; regional overrides</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">check_circle</span>
                    <span>Cross-location client profiles, loyalty &amp; project history</span>
                  </li>
                </ul>
                <div className="pt-2">
                  <a href="#demo" className="inline-flex items-center gap-2 font-body text-label-lg text-light-primary hover:underline">
                    <span>See the multi-location view in a live demo</span>
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
                  </a>
                </div>
              </div>
              <div className="lg:col-span-6">
                <img src="https://lh3.googleusercontent.com/aida/ALJJyrDt4oYh4OsvF9afB1yO0UEW1KK9ngTWfy5pKhVLM8kyK6CkwxiVHLMF7J0ZlkpetUJ7vNDHpVCdfY1k_flZLeAifzb6FJ4O_UIeFQPbmbm1EdUumjUm0I3UNGZOejpYxREY1dJR7ElxkfIal1FKmbI9avDvRChe-aJQJoEa_l7hkTiklu0y8eJf9viVG02D1y7t29lLNzQ8EIgAOQtppChA5v-P_t1-2fSaUreFKmoVaDyRqRAAxbNq" alt="Modern multi-branch salon and spa interior managed with Koowner" className="w-full h-72 lg:h-80 object-cover rounded-lg border border-light-outline-variant" />
              </div>
            </div>

            
            <div role="tabpanel" id="panel-booking" aria-labelledby="tab-booking" tabIndex={0} hidden={tab !== 'booking'} className={`feature-panel ${tab === 'booking' ? '' : 'hidden'} w-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center`}>
              <div className="lg:col-span-6 flex flex-col gap-5">
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Faster bookings, checkout, and client approvals
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Clients book online around the clock by location, service, therapist, or designer. At the front desk or on site, convert any appointment or approved quote into an invoice in two clicks.
                </p>
                <ul className="flex flex-col gap-3">
                  <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">check_circle</span>
                    <span>Automated SMS &amp; WhatsApp reminders cut no-shows by 52%</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">check_circle</span>
                    <span>Walk-in queue board, treatment-room board &amp; site-visit calendar</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">check_circle</span>
                    <span>Retail, product &amp; material upsells linked directly to inventory</span>
                  </li>
                </ul>
              </div>
              <div className="lg:col-span-6 rounded-lg border border-light-outline-variant bg-light-surface-container-low p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="font-headline text-title-lg text-light-on-surface">POS &amp; Deposit Summary</span>
                  <span className="px-2.5 py-1 rounded-full bg-success text-on-success font-body text-label-sm">Auto-Synced</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-md bg-light-surface border border-light-outline-variant">
                    <span className="font-body text-body-sm text-light-on-surface-variant">No-Show Reduction</span>
                    <p className="font-headline text-headline-md text-light-primary tabular-nums mt-1">-52%</p>
                  </div>
                  <div className="p-4 rounded-md bg-light-surface border border-light-outline-variant">
                    <span className="font-body text-body-sm text-light-on-surface-variant">Avg. Checkout Time</span>
                    <p className="font-headline text-headline-md text-light-primary tabular-nums mt-1">18 sec</p>
                  </div>
                </div>
              </div>
            </div>

            
            <div role="tabpanel" id="panel-staff" aria-labelledby="tab-staff" tabIndex={0} hidden={tab !== 'staff'} className={`feature-panel ${tab === 'staff' ? '' : 'hidden'} w-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center`}>
              <div className="lg:col-span-6 flex flex-col gap-5">
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Automated commissions, rosters, and payroll
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Configure commission tiers for services, retail, and projects, track tips and incentives, and generate location-ready payroll reports in seconds.
                </p>
                <ul className="flex flex-col gap-3">
                  <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">check_circle</span>
                    <span>Tiered service, retail &amp; project commission rules per role</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">check_circle</span>
                    <span>Staff self-service shift &amp; time-off portal</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">check_circle</span>
                    <span>One-click CSV &amp; accounting exports</span>
                  </li>
                </ul>
              </div>
              <div className="lg:col-span-6 rounded-lg border border-light-outline-variant bg-light-surface-container-low p-6 flex flex-col gap-3">
                <div className="flex items-center justify-between pb-2 border-b border-light-outline-variant">
                  <span className="font-body text-label-lg text-light-on-surface">Weekly Payout Preview</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">4 Locations</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="font-body text-body-md text-light-on-surface">Jordan M. (Senior Stylist)</span>
                  <span className="font-body text-label-lg text-light-primary tabular-nums">$1,480.00</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="font-body text-body-md text-light-on-surface">Aisha L. (Lead Esthetician)</span>
                  <span className="font-body text-label-lg text-light-primary tabular-nums">$1,310.00</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="font-body text-body-md text-light-on-surface">Rhea S. (Interior Designer)</span>
                  <span className="font-body text-label-lg text-light-primary tabular-nums">$1,195.00</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      
      <section id="how-it-works" className="relative overflow-hidden bg-brand-navy text-dark-on-surface py-16 lg:py-20 px-4 md:px-6">
        {/* Line Spiral background */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <LineSpiral />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto flex flex-col gap-12">
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-3">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
              Go Live in Three Simple Steps
            </h2>
            <p className="font-body text-body-lg text-dark-on-surface-variant text-pretty">
              No complex setup. Your business receives a private, isolated admin dashboard as soon as payment is confirmed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-lg border border-dark-outline-variant bg-dark-surface-container p-7 flex flex-col gap-4">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded bg-light-primary text-light-on-primary">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">video_call</span>
              </span>
              <h3 className="font-headline text-title-lg text-dark-on-surface">1. Request a Live Demo</h3>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                Tell us your sector, number of locations, and service mix. A specialist walks you through a dashboard tailored to your business.
              </p>
            </div>

            <div className="rounded-lg border border-dark-outline-variant bg-dark-surface-container p-7 flex flex-col gap-4">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded bg-light-primary text-light-on-primary">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">payments</span>
              </span>
              <h3 className="font-headline text-title-lg text-dark-on-surface">2. Select Plan &amp; Pay</h3>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                Choose Starter, Growth Chain, or Enterprise Group and complete secure checkout. Annual billing saves 35%.
              </p>
            </div>

            <div className="rounded-lg border border-dark-outline-variant bg-dark-surface-container p-7 flex flex-col gap-4">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded bg-light-primary text-light-on-primary">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">admin_panel_settings</span>
              </span>
              <h3 className="font-headline text-title-lg text-dark-on-surface">3. Launch Admin Dashboard</h3>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                Receive your admin credentials instantly, migrate your staff and client data at no cost, and open bookings across all locations.
              </p>
            </div>
          </div>
        </div>
      </section>

      
      <section id="stories" className="bg-light-surface py-16 lg:py-20 px-4 md:px-6">
        <div className="max-w-7xl mx-auto flex flex-col gap-12">
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-3">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Trusted by Owners Across Every Sector
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Measured results from salon groups, day spas, and interior design studios.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            
            <article className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                <span className="inline-flex self-start px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-body text-label-sm tabular-nums">
                  +34% Repeat Bookings
                </span>
                <p className="font-body text-body-md text-light-on-surface">
                  “I used to phone six location managers every evening for daily totals. Now one dashboard shows every chair, tip, and deposit in real time.”
                </p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-light-outline-variant">
                <img src="https://lh3.googleusercontent.com/aida/ALJJyrDBFJOjfvRT2PRwz7FBTqBgkZ49LOp_oRi5OlHwR0rBSGP2Kexz8fxxknwr_aKY4O3YZ6lo9EED54le4IAwpqsMFarbIG0y-5vX7xzyn34-8mMf2fDi8u5b85Ri0gk3ziD52xEs--P68yPbw50pdtiojYKzYCHZlm1TkoyImuCBdIZc6dTy4butc9lwZlbG7ytbCdtxwIDjho6q-Pb7kOo3Mgl1X9nXWHxLMw2ahwzx4bSK66E" alt="Elena Vance" className="w-12 h-12 rounded-full object-cover" />
                <div className="flex flex-col">
                  <span className="font-body text-label-lg text-light-on-surface">Elena Vance</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">Lumi Hair Collective • 6 Locations</span>
                </div>
              </div>
            </article>

            
            <article className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                <span className="inline-flex self-start px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-body text-label-sm tabular-nums">
                  11 Hrs Saved Weekly
                </span>
                <p className="font-body text-body-md text-light-on-surface">
                  “Quotes, vendor orders, and milestone billing were spread across five spreadsheets. Now every project, site visit, and payment lives in one dashboard.”
                </p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-light-outline-variant">
                <img src="https://lh3.googleusercontent.com/aida/ALJJyrA0d3Elyh2IwbQDaUrwtikLEV9wujkoR9CdF1otYkSlb_z4TOpvL6pQoEBWbGbmdqFbvPpWZO6TgCMyV5rRRM_S51h4N2NX-xQRi2EndbJ2ho7HzuPsSDJYTzyqgVKCdERgRC-kevGIRNwEtBHvICPkfS0tvCnQHrDuh2Pa7bZlYuT2CRAmgc7PAMOT-Zk5kuSGvpU4gPu0XrmXpMTcfQIev3GxidfH_q-Wn7BIBlFNX-UYCg_v" alt="Marcus Thorne" className="w-12 h-12 rounded-full object-cover" />
                <div className="flex flex-col">
                  <span className="font-body text-label-lg text-light-on-surface">Marcus Thorne</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">Arcline Interiors • 9 Active Projects</span>
                </div>
              </div>
            </article>

            
            <article className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                <span className="inline-flex self-start px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-body text-label-sm tabular-nums">
                  -52% Fewer No-Shows
                </span>
                <p className="font-body text-body-md text-light-on-surface">
                  “We booked a demo on Tuesday, subscribed on Wednesday, and had all three spa locations running in our new admin portal by Friday.”
                </p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-light-outline-variant">
                <img src="https://lh3.googleusercontent.com/aida/ALJJyrDDT1FmAhdUIZeYQkOSkxNQzfFsV5V-lt8TP8I-dfqxXk36-_qn9mFGiOI3E3VAqKB0cghtcFauPEG9RVYN_vfQs123NSlGE8A2VxpP3MH_MZhIqg0OMyjFIzIZTesBkPdijk-kxu_wyYToyE9LyGXXkdgrdZE-L_7o05B59bGEBcoVnvOVy1As-bmKiWKTPZM6s3WFVqYkwtUapb3aJkikRpr7Pmd5feGiw_1DbLUYhS91BJk" alt="Priya Nair" className="w-12 h-12 rounded-full object-cover" />
                <div className="flex flex-col">
                  <span className="font-body text-label-lg text-light-on-surface">Priya Nair</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">Serein Day Spa • 3 Locations</span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      
      <section id="demo" className="bg-light-surface-container-low py-16 lg:py-20 px-4 md:px-6 border-y border-light-outline-variant">
        <div className="max-w-5xl mx-auto rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-8 lg:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Book Your Personalised Demo
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              See how Koowner fits your salon, spa, or interior design business. After the walkthrough, choose a plan and your dedicated admin portal is activated immediately.
            </p>
            <div className="flex flex-col gap-2.5 pt-2">
              <div className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">schedule</span>
                <span>15-minute personalised walkthrough</span>
              </div>
              <div className="flex items-center gap-2 font-body text-body-sm text-light-on-surface">
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">verified</span>
                <span>No obligation before you choose a plan</span>
              </div>
            </div>
          </div>

          <form id="demo-form" className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="salon-name" className="font-body text-label-md text-light-on-surface">Business or Brand Name</label>
              <input id="salon-name" type="text" required placeholder="e.g., Lumi Wellness Group" className="rounded border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-light-primary" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="owner-email" className="font-body text-label-md text-light-on-surface">Work Email</label>
              <input id="owner-email" type="email" required placeholder="you@yourbusiness.com" className="rounded border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-light-primary" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="branch-count" className="font-body text-label-md text-light-on-surface">Number of Locations</label>
              <select id="branch-count" defaultValue="2 – 5 Locations" className="rounded border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-light-primary">
                <option>1 Location (Independent)</option>
                <option>2 – 5 Locations</option>
                <option>6 – 15 Locations</option>
                <option>15+ Locations (Enterprise)</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="business-type" className="font-body text-label-md text-light-on-surface">Business Type</label>
              <select id="business-type" className="rounded border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-light-primary">
                <option>Hair Salon &amp; Barbershop</option>
                <option>Day Spa &amp; Wellness</option>
                <option>Interior Design &amp; Fit-out</option>
                <option>Multi-Concept Group</option>
              </select>
            </div>
            <div className="sm:col-span-2 pt-2">
              <button type="submit" className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-brand-purple transition-colors duration-state-change ease-state-change">
                <span>Request Live Demo</span>
              </button>
              <p id="demo-confirmation" className={`${sent ? '' : 'hidden'} mt-3 p-3 rounded bg-light-secondary-container text-light-on-secondary-container font-body text-body-sm text-center`}>
                Thank you. Your request has been received, and available times and plan checkout links are on their way to your inbox.
              </p>
            </div>
          </form>
        </div>
      </section>

      
      <section id="faq" className="bg-light-surface py-16 lg:py-20 px-4 md:px-6">
        <div className="max-w-3xl mx-auto flex flex-col gap-10">
          <div className="text-center flex flex-col gap-3">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
              Frequently Asked Questions
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant">
              Everything you need to know about demos, payment, and admin access.
            </p>
          </div>

          
          <div className="flex flex-col gap-3">
            <details className="group rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-5" open>
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-body text-title-md text-light-on-surface">
                <span>How quickly do we get admin access after payment?</span>
                <span className="material-symbols-outlined text-title-lg text-light-primary transition-transform duration-state-change group-open:rotate-180" aria-hidden="true">expand_more</span>
              </summary>
              <div className="pt-3">
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Immediately. Once you complete payment after your demo (or directly from the pricing section), Koowner automatically provisions your private admin dashboard and emails your owner login link within seconds.
                </p>
              </div>
            </details>

            <details className="group rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-5">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-body text-title-md text-light-on-surface">
                <span>Can I manage multiple locations or projects from one admin login?</span>
                <span className="material-symbols-outlined text-title-lg text-light-primary transition-transform duration-state-change group-open:rotate-180" aria-hidden="true">expand_more</span>
              </summary>
              <div className="pt-3">
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Yes. Growth Chain supports up to 5 locations and Enterprise Group supports unlimited locations. You can view consolidated revenue or filter down to any individual salon, spa, or interior project.
                </p>
              </div>
            </details>

            <details className="group rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-5">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-body text-title-md text-light-on-surface">
                <span>Do you migrate our existing client and service data?</span>
                <span className="material-symbols-outlined text-title-lg text-light-primary transition-transform duration-state-change group-open:rotate-180" aria-hidden="true">expand_more</span>
              </summary>
              <div className="pt-3">
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Yes—free of charge on every plan. Our onboarding team imports your client directory, service menu or project list, and upcoming appointments from spreadsheets or your previous software.
                </p>
              </div>
            </details>

            <details className="group rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-5">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-body text-title-md text-light-on-surface">
                <span>Can location managers and team leads have limited permissions?</span>
                <span className="material-symbols-outlined text-title-lg text-light-primary transition-transform duration-state-change group-open:rotate-180" aria-hidden="true">expand_more</span>
              </summary>
              <div className="pt-3">
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Yes. As the master owner, you control who can view financial totals, issue refunds, edit staff commissions, or access other locations.
                </p>
              </div>
            </details>

            <details className="group rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-5">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-body text-title-md text-light-on-surface">
                <span>Does Koowner work for interior design and fit-out businesses?</span>
                <span className="material-symbols-outlined text-title-lg text-light-primary transition-transform duration-state-change group-open:rotate-180" aria-hidden="true">expand_more</span>
              </summary>
              <div className="pt-3">
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Yes. Interior studios get a quotes and BOQ builder, site-visit scheduling, vendor and material orders, and milestone-based invoicing, alongside the same multi-location dashboard used by salons and spas.
                </p>
              </div>
            </details>
          </div>
        </div>
      </section>

    </main>

    
    <footer className="bg-brand-navy text-dark-on-surface py-12 px-4 md:px-6 border-t border-dark-outline-variant">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-dark-outline-variant">
        <div className="flex flex-col gap-3">
          <div className="inline-flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-light-primary text-light-on-primary">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">content_cut</span>
            </span>
            <span className="font-headline text-title-lg text-dark-on-surface">Koowner</span>
          </div>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Multi-location business management SaaS for modern salons, spas, and interior studios.
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="font-body text-label-md text-dark-on-surface">Platform</span>
          <a href="#features" className="font-body text-body-sm text-dark-on-surface-variant hover:text-dark-on-surface">Multi-Location Dashboard</a>
          <a href="#features" className="font-body text-body-sm text-dark-on-surface-variant hover:text-dark-on-surface">Booking &amp; POS</a>
          <a href="#features" className="font-body text-body-sm text-dark-on-surface-variant hover:text-dark-on-surface">Staff &amp; Commissions</a>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="font-body text-label-md text-dark-on-surface">Solutions</span>
          <a href="#pricing" className="font-body text-body-sm text-dark-on-surface-variant hover:text-dark-on-surface">Salons &amp; Barbershops</a>
          <a href="#pricing" className="font-body text-body-sm text-dark-on-surface-variant hover:text-dark-on-surface">Day Spas &amp; Wellness</a>
          <a href="#pricing" className="font-body text-body-sm text-dark-on-surface-variant hover:text-dark-on-surface">Interiors &amp; Fit-out</a>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="font-body text-label-md text-dark-on-surface">Get Started</span>
          <a href="#demo" className="font-body text-body-sm text-dark-on-surface-variant hover:text-dark-on-surface">Request Live Demo</a>
          <a href="#pricing" className="font-body text-body-sm text-dark-on-surface-variant hover:text-dark-on-surface">Compare Plans</a>
          <a href="#faq" className="font-body text-body-sm text-dark-on-surface-variant hover:text-dark-on-surface">Onboarding FAQ</a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="font-body text-body-sm text-dark-on-surface-variant">
          © 2026 Koowner Inc. All rights reserved.
        </p>
        <p className="font-body text-body-sm text-dark-on-surface-variant">
          24/7 Priority Support • 99.98% Uptime SLA
        </p>
      </div>
    </footer>

  </div>
  );
}