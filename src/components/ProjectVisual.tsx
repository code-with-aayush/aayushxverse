"use client";

import { useState } from "react";
import Image from "next/image";
import type { Project } from "@/db/schema";

/**
 * Hand-drawn product UI mockups. Each one is a small SVG that
 * shows a real screen from the actual product - not a stock illustration.
 * Kept neutral (greys + single accent) so they look honest, not glossy.
 */
export function ProjectVisual({ project }: { project: Project }) {
  const [customMediaError, setCustomMediaError] = useState(false);
  const [slugImageError, setSlugImageError] = useState(false);

  const customMediaUrl = project.mediaUrl;
  const isGif = Boolean(customMediaUrl && customMediaUrl.toLowerCase().includes(".gif"));

  if (customMediaUrl && !customMediaError) {
    return (
      <div style={{ width: "100%", height: "100%", position: "relative" }}>
        <Image
          src={customMediaUrl}
          alt={project.name}
          width={800}
          height={450}
          sizes="(max-width: 1024px) 100vw, 800px"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          onError={() => setCustomMediaError(true)}
          unoptimized={isGif}
          priority
        />
      </div>
    );
  }

  if (!slugImageError) {
    return (
      <div style={{ width: "100%", height: "100%", position: "relative" }}>
        <Image
          src={`/projects/${project.slug}.png`}
          alt={project.name}
          width={800}
          height={450}
          sizes="(max-width: 1024px) 100vw, 800px"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          onError={() => setSlugImageError(true)}
          priority
        />
      </div>
    );
  }

  switch (project.slug) {
    case "mandi-live":
      return <MandiLiveVisual />;
    case "pgfinder":
      return <PGFinderVisual />;
    case "carequeue":
      return <CareQueueVisual />;
    case "medtrack":
      return <MedTrackVisual />;
    case "splitsmart":
      return <SplitSmartVisual />;
    case "rentsafe":
      return <RentSafeVisual />;
    case "emiwise":
      return <EMIwiseVisual />;
    default:
      return <DefaultVisual />;
  }
}

const ACCENT = "#938A87";
const ACCENT_LIGHT = "rgba(147, 138, 135, 0.18)";
const INK = "#0A0A0A";
const TEXT = "#E8E4E2";
const SOFT = "#938A87";
const LINE = "#363636";
const CARD = "#19191A";
const BG = "#0A0A0A";

/* ────────────────────────────────────────────────────────────
   Mandi Live - Crop price tracker with chart
   ──────────────────────────────────────────────────────────── */
function MandiLiveVisual() {
  // 30 days of price data (realistic wheat prices, ₹/quintal)
  const points = [2180, 2210, 2200, 2240, 2235, 2260, 2280, 2275, 2290, 2310,
                  2305, 2295, 2320, 2350, 2340, 2360, 2380, 2370, 2390, 2410,
                  2405, 2420, 2440, 2435, 2450, 2470, 2465, 2480, 2495, 2510];
  const max = Math.max(...points);
  const min = Math.min(...points);
  const w = 800, h = 360, pad = 50;
  const stepX = (w - pad * 2) / (points.length - 1);
  const pathD = points.map((p, i) => {
    const x = pad + i * stepX;
    const y = h - pad - ((p - min) / (max - min)) * (h - pad * 2);
    return `${i === 0 ? "M" : "L"} ${x} ${y}`;
  }).join(" ");
  const areaD = pathD + ` L ${pad + (points.length - 1) * stepX} ${h - pad} L ${pad} ${h - pad} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
      <rect width={w} height={h} fill={BG} />
      {/* Top bar */}
      <rect x={0} y={0} width={w} height={48} fill={CARD} />
      <rect x={0} y={47} width={w} height={1} fill={LINE} />
      <text x={24} y={30} fontFamily="ui-sans-serif, system-ui" fontSize="14" fontWeight="600" fill={TEXT}>Mandi Live</text>
      <rect x={w - 180} y={14} width={156} height={22} rx={4} fill={BG} stroke={LINE} />
      <text x={w - 170} y={29} fontFamily="ui-monospace, monospace" fontSize="11" fill={SOFT}>🔍  Search crop...</text>

      {/* Filter chips */}
      <rect x={24} y={70} width={68} height={24} rx={4} fill={ACCENT_LIGHT} />
      <text x={58} y={86} fontFamily="ui-monospace, monospace" fontSize="11" fontWeight="500" fill={ACCENT} textAnchor="middle">Wheat</text>
      <rect x={100} y={70} width={88} height={24} rx={4} fill={CARD} stroke={LINE} />
      <text x={144} y={86} fontFamily="ui-monospace, monospace" fontSize="11" fill={SOFT} textAnchor="middle">Delhi Mandi</text>
      <rect x={196} y={70} width={78} height={24} rx={4} fill={CARD} stroke={LINE} />
      <text x={235} y={86} fontFamily="ui-monospace, monospace" fontSize="11" fill={SOFT} textAnchor="middle">30 days</text>

      {/* Price card */}
      <rect x={24} y={112} width={260} height={92} rx={8} fill={CARD} stroke={LINE} />
      <text x={40} y={136} fontFamily="ui-sans-serif, system-ui" fontSize="11" fontWeight="500" fill={SOFT} letterSpacing="0.1em">{"TODAY'S PRICE"}</text>
      <text x={40} y={172} fontFamily="ui-sans-serif, system-ui" fontSize="32" fontWeight="700" fill={INK}>₹2,510</text>
      <text x={40} y={194} fontFamily="ui-monospace, monospace" fontSize="12" fill={ACCENT}>↑ ₹40 vs yesterday</text>

      {/* Trend badge */}
      <rect x={300} y={112} width={140} height={92} rx={8} fill={CARD} stroke={LINE} />
      <text x={316} y={136} fontFamily="ui-sans-serif, system-ui" fontSize="11" fontWeight="500" fill={SOFT} letterSpacing="0.1em">30-DAY HIGH</text>
      <text x={316} y={172} fontFamily="ui-sans-serif, system-ui" fontSize="22" fontWeight="600" fill={INK}>₹2,510</text>
      <text x={316} y={194} fontFamily="ui-monospace, monospace" fontSize="11" fill={SOFT}>+15.1% trend</text>

      <rect x={456} y={112} width={140} height={92} rx={8} fill={CARD} stroke={LINE} />
      <text x={472} y={136} fontFamily="ui-sans-serif, system-ui" fontSize="11" fontWeight="500" fill={SOFT} letterSpacing="0.1em">30-DAY LOW</text>
      <text x={472} y={172} fontFamily="ui-sans-serif, system-ui" fontSize="22" fontWeight="600" fill={INK}>₹2,180</text>
      <text x={472} y={194} fontFamily="ui-monospace, monospace" fontSize="11" fill={SOFT}>Jan 14</text>

      {/* Chart */}
      <path d={areaD} fill={ACCENT_LIGHT} opacity="0.5" />
      <path d={pathD} stroke={ACCENT} strokeWidth={2} fill="none" />
      <circle cx={pad + 29 * stepX} cy={h - pad - ((points[29] - min) / (max - min)) * (h - pad * 2)} r={4} fill={ACCENT} />
      <circle cx={pad + 29 * stepX} cy={h - pad - ((points[29] - min) / (max - min)) * (h - pad * 2)} r={8} fill={ACCENT} opacity="0.2" />

      {/* X axis labels */}
      <text x={pad} y={h - 18} fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT}>Day 1</text>
      <text x={w / 2} y={h - 18} fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT} textAnchor="middle">Day 15</text>
      <text x={w - pad} y={h - 18} fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT} textAnchor="end">Today</text>
    </svg>
  );
}

/* ────────────────────────────────────────────────────────────
   PGFinder - Map with PG pins
   ──────────────────────────────────────────────────────────── */
function PGFinderVisual() {
  return (
    <svg viewBox="0 0 800 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
      <rect width="800" height="360" fill={BG} />
      {/* Sidebar */}
      <rect x="0" y="0" width="280" height="360" fill={CARD} />
      <rect x="280" y="0" width="1" height="360" fill={LINE} />

      <text x="20" y="32" fontFamily="ui-sans-serif, system-ui" fontSize="15" fontWeight="600" fill={INK}>PGFinder</text>
      <rect x="20" y="48" width="240" height="34" rx="6" fill={BG} stroke={LINE} />
      <text x="36" y="69" fontFamily="ui-monospace, monospace" fontSize="12" fill={SOFT}>📍  Koramangala, Bangalore</text>

      {/* Filter chips */}
      <text x="20" y="108" fontFamily="ui-monospace, monospace" fontSize="10" fontWeight="600" fill={SOFT} letterSpacing="0.1em">FILTERS</text>
      <rect x="20" y="120" width="56" height="22" rx="4" fill={ACCENT_LIGHT} />
      <text x="48" y="135" fontFamily="ui-monospace, monospace" fontSize="10" fill={ACCENT} textAnchor="middle">Boys</text>
      <rect x="82" y="120" width="68" height="22" rx="4" fill={CARD} stroke={LINE} />
      <text x="116" y="135" fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT} textAnchor="middle">AC</text>
      <rect x="156" y="120" width="80" height="22" rx="4" fill={CARD} stroke={LINE} />
      <text x="196" y="135" fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT} textAnchor="middle">₹8-12k</text>

      {/* Result cards */}
      <text x="20" y="172" fontFamily="ui-sans-serif, monospace" fontSize="11" fill={SOFT}>3 listings near you</text>

      <rect x="20" y="184" width="240" height="58" rx="6" fill={CARD} stroke={LINE} />
      <rect x="28" y="192" width="42" height="42" rx="4" fill={ACCENT_LIGHT} />
      <text x="49" y="217" fontFamily="ui-sans-serif, system-ui" fontSize="14" textAnchor="middle">🏠</text>
      <text x="80" y="204" fontFamily="ui-sans-serif, system-ui" fontSize="12" fontWeight="600" fill={TEXT}>Sunrise PG</text>
      <text x="80" y="220" fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT}>₹10,500/mo • Verified ✓</text>
      <text x="80" y="234" fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT}>0.4 km away</text>

      <rect x="20" y="250" width="240" height="58" rx="6" fill={CARD} stroke={LINE} />
      <rect x="28" y="258" width="42" height="42" rx="4" fill="#FEF3C7" />
      <text x="49" y="283" fontFamily="ui-sans-serif, system-ui" fontSize="14" textAnchor="middle">🏠</text>
      <text x="80" y="270" fontFamily="ui-sans-serif, system-ui" fontSize="12" fontWeight="600" fill={TEXT}>Comfort Stays</text>
      <text x="80" y="286" fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT}>₹9,000/mo • New listing</text>
      <text x="80" y="300" fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT}>0.7 km away</text>

      {/* Map area */}
      <g>
        {/* Map "blocks" - rectangles representing city blocks */}
        <rect x="320" y="50" width="140" height="60" fill="#E5E7EB" />
        <rect x="480" y="40" width="120" height="80" fill="#E5E7EB" />
        <rect x="320" y="140" width="180" height="70" fill="#D1D5DB" />
        <rect x="520" y="150" width="100" height="60" fill="#E5E7EB" />
        <rect x="640" y="50" width="120" height="80" fill="#E5E7EB" />
        <rect x="640" y="160" width="130" height="50" fill="#E5E7EB" />
        <rect x="320" y="240" width="160" height="80" fill="#E5E7EB" />
        <rect x="500" y="230" width="120" height="90" fill="#D1D5DB" />
        <rect x="640" y="230" width="140" height="90" fill="#E5E7EB" />

        {/* Roads */}
        <line x1="320" y1="120" x2="770" y2="120" stroke="#FFFFFF" strokeWidth="6" />
        <line x1="320" y1="220" x2="770" y2="220" stroke="#FFFFFF" strokeWidth="6" />
        <line x1="460" y1="40" x2="460" y2="320" stroke="#FFFFFF" strokeWidth="6" />
        <line x1="620" y1="40" x2="620" y2="320" stroke="#FFFFFF" strokeWidth="6" />

        {/* Map pins */}
        <g>
          <circle cx="380" cy="180" r="16" fill={ACCENT} />
          <text x="380" y="186" fontFamily="ui-sans-serif, system-ui" fontSize="13" fontWeight="600" fill="#FFFFFF" textAnchor="middle">₹10k</text>
        </g>
        <g>
          <circle cx="540" cy="100" r="16" fill={ACCENT} />
          <text x="540" y="106" fontFamily="ui-sans-serif, system-ui" fontSize="13" fontWeight="600" fill="#FFFFFF" textAnchor="middle">₹9k</text>
        </g>
        <g>
          <circle cx="700" cy="280" r="16" fill="#F59E0B" />
          <text x="700" y="286" fontFamily="ui-sans-serif, system-ui" fontSize="13" fontWeight="600" fill="#FFFFFF" textAnchor="middle">₹8k</text>
        </g>
      </g>
    </svg>
  );
}

/* ────────────────────────────────────────────────────────────
   CareQueue - Appointment booking
   ──────────────────────────────────────────────────────────── */
function CareQueueVisual() {
  const slots = [
    { time: "9:00 AM", status: "booked" },
    { time: "9:30 AM", status: "booked" },
    { time: "10:00 AM", status: "free" },
    { time: "10:30 AM", status: "you" },
    { time: "11:00 AM", status: "free" },
    { time: "11:30 AM", status: "booked" },
  ];
  return (
    <svg viewBox="0 0 800 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
      <rect width="800" height="360" fill={BG} />
      <rect x="0" y="0" width="800" height="56" fill={CARD} />
      <rect x="0" y="55" width="800" height="1" fill={LINE} />
      <text x="24" y="34" fontFamily="ui-sans-serif, system-ui" fontSize="15" fontWeight="600" fill={INK}>CareQueue</text>
      <rect x="640" y="16" width="124" height="24" rx="5" fill={BG} stroke={LINE} />
      <text x="656" y="32" fontFamily="ui-monospace, monospace" fontSize="11" fill={SOFT}>📅  Today, 10 Jan</text>

      {/* Doctor card */}
      <rect x="24" y="80" width="380" height="120" rx="10" fill={CARD} stroke={LINE} />
      <circle cx="68" cy="124" r="22" fill={ACCENT_LIGHT} />
      <text x="68" y="130" fontFamily="ui-sans-serif, system-ui" fontSize="18" textAnchor="middle">👨‍⚕️</text>
      <text x="104" y="118" fontFamily="ui-sans-serif, system-ui" fontSize="15" fontWeight="600" fill={INK}>Dr. Rajesh Kumar</text>
      <text x="104" y="136" fontFamily="ui-monospace, monospace" fontSize="11" fill={SOFT}>General Physician • 14 yrs</text>
      <text x="104" y="156" fontFamily="ui-monospace, monospace" fontSize="11" fill={SOFT}>Sai Clinic, Koramangala</text>
      <rect x="104" y="166" width="80" height="20" rx="4" fill={ACCENT_LIGHT} />
      <text x="144" y="180" fontFamily="ui-monospace, monospace" fontSize="10" fontWeight="600" fill={ACCENT} textAnchor="middle">★ 4.8 (210)</text>

      <text x="24" y="226" fontFamily="ui-sans-serif, system-ui" fontSize="13" fontWeight="600" fill={INK}>Available slots</text>
      <text x="24" y="244" fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT}>Morning</text>

      {/* Slots grid */}
      <g>
        {slots.map((slot, i) => {
          const x = 24 + (i % 3) * 128;
          const y = 256 + Math.floor(i / 3) * 44;
          const fill = slot.status === "you" ? ACCENT : slot.status === "free" ? CARD : "#F4F4F2";
          const stroke = slot.status === "you" ? ACCENT : LINE;
          const color = slot.status === "you" ? "#FFFFFF" : slot.status === "free" ? TEXT : SOFT;
          return (
            <g key={i}>
              <rect x={x} y={y} width="120" height="36" rx="6" fill={fill} stroke={stroke} />
              <text x={x + 60} y={y + 23} fontFamily="ui-monospace, monospace" fontSize="12" fontWeight="500" fill={color} textAnchor="middle">{slot.time}</text>
            </g>
          );
        })}
      </g>

      {/* Queue position card */}
      <rect x="430" y="80" width="346" height="248" rx="10" fill={CARD} stroke={LINE} />
      <text x="454" y="110" fontFamily="ui-sans-serif, system-ui" fontSize="13" fontWeight="600" fill={INK}>{"You're in the queue"}</text>
      <text x="454" y="130" fontFamily="ui-monospace, monospace" fontSize="11" fill={SOFT}>Estimated wait: 12 min</text>

      <text x="603" y="220" fontFamily="ui-sans-serif, system-ui" fontSize="76" fontWeight="600" fill={ACCENT} textAnchor="middle">#3</text>
      <text x="603" y="248" fontFamily="ui-monospace, monospace" fontSize="11" fill={SOFT} textAnchor="middle">in queue</text>

      <line x1="454" y1="272" x2="752" y2="272" stroke={LINE} />
      <text x="454" y="294" fontFamily="ui-monospace, monospace" fontSize="11" fill={SOFT}>SMS sent to +91 98***12345</text>
      <rect x="454" y="304" width="120" height="22" rx="4" fill={ACCENT} />
      <text x="514" y="319" fontFamily="ui-monospace, monospace" fontSize="10" fontWeight="600" fill="#FFFFFF" textAnchor="middle">✓ Confirmed</text>
    </svg>
  );
}

/* ────────────────────────────────────────────────────────────
   MedTrack - Medicine expiry tracker
   ──────────────────────────────────────────────────────────── */
function MedTrackVisual() {
  const meds = [
    { name: "Crocin 500mg", qty: "10 strips", expiry: "Mar 2026", status: "ok" },
    { name: "Metformin 250mg", qty: "4 strips", expiry: "Feb 8, 2026", status: "warn" },
    { name: "Aspirin 75mg", qty: "2 strips", expiry: "Jan 5, 2026", status: "bad" },
  ];
  return (
    <svg viewBox="0 0 800 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
      <rect width="800" height="360" fill={BG} />
      <rect x="0" y="0" width="800" height="56" fill={CARD} />
      <rect x="0" y="55" width="800" height="1" fill={LINE} />
      <text x="24" y="34" fontFamily="ui-sans-serif, system-ui" fontSize="15" fontWeight="600" fill={INK}>MedTrack</text>
      <text x="24" y="48" fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT}>Family medicine cabinet</text>

      {/* Summary cards */}
      <rect x="24" y="80" width="160" height="72" rx="8" fill={CARD} stroke={LINE} />
      <text x="40" y="100" fontFamily="ui-monospace, monospace" fontSize="10" fontWeight="600" fill={SOFT} letterSpacing="0.1em">TOTAL</text>
      <text x="40" y="132" fontFamily="ui-sans-serif, system-ui" fontSize="26" fontWeight="600" fill={INK}>3</text>
      <text x="80" y="132" fontFamily="ui-monospace, monospace" fontSize="11" fill={SOFT}>medicines</text>

      <rect x="196" y="80" width="160" height="72" rx="8" fill="#ECFDF5" stroke="#A7F3D0" />
      <text x="212" y="100" fontFamily="ui-monospace, monospace" fontSize="10" fontWeight="600" fill="#047857" letterSpacing="0.1em">SAFE</text>
      <text x="212" y="132" fontFamily="ui-sans-serif, system-ui" fontSize="26" fontWeight="600" fill="#047857">1</text>
      <text x="248" y="132" fontFamily="ui-monospace, monospace" fontSize="11" fill="#065F46">in date</text>

      <rect x="368" y="80" width="160" height="72" rx="8" fill="#FEF3C7" stroke="#FDE68A" />
      <text x="384" y="100" fontFamily="ui-monospace, monospace" fontSize="10" fontWeight="600" fill="#B45309" letterSpacing="0.1em">EXPIRING</text>
      <text x="384" y="132" fontFamily="ui-sans-serif, system-ui" fontSize="26" fontWeight="600" fill="#B45309">1</text>
      <text x="420" y="132" fontFamily="ui-monospace, monospace" fontSize="11" fill="#92400E">soon</text>

      <rect x="540" y="80" width="160" height="72" rx="8" fill="#FEF2F2" stroke="#FECACA" />
      <text x="556" y="100" fontFamily="ui-monospace, monospace" fontSize="10" fontWeight="600" fill="#B91C1C" letterSpacing="0.1em">EXPIRED</text>
      <text x="556" y="132" fontFamily="ui-sans-serif, system-ui" fontSize="26" fontWeight="600" fill="#B91C1C">1</text>
      <text x="592" y="132" fontFamily="ui-monospace, monospace" fontSize="11" fill="#991B1B">discard</text>

      {/* List */}
      <text x="24" y="180" fontFamily="ui-sans-serif, system-ui" fontSize="13" fontWeight="600" fill={INK}>All medicines</text>
      {meds.map((med, i) => {
        const y = 200 + i * 48;
        const accentColor = med.status === "ok" ? "#10B981" : med.status === "warn" ? "#F59E0B" : "#EF4444";
        const bgColor = med.status === "ok" ? "#ECFDF5" : med.status === "warn" ? "#FEF3C7" : "#FEF2F2";
        const statusLabel = med.status === "ok" ? "OK" : med.status === "warn" ? "SOON" : "EXPIRED";
        return (
          <g key={i}>
            <rect x="24" y={y} width="676" height="40" rx="8" fill={CARD} stroke={LINE} />
            <circle cx="46" cy={y + 20} r="6" fill={accentColor} />
            <text x="64" y={y + 18} fontFamily="ui-sans-serif, system-ui" fontSize="13" fontWeight="500" fill={INK}>{med.name}</text>
            <text x="64" y={y + 32} fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT}>{med.qty}</text>
            <text x="500" y={y + 24} fontFamily="ui-monospace, monospace" fontSize="11" fill={SOFT}>Expires</text>
            <text x="556" y={y + 24} fontFamily="ui-monospace, monospace" fontSize="11" fontWeight="500" fill={INK}>{med.expiry}</text>
            <rect x="640" y={y + 10} width="56" height="20" rx="10" fill={bgColor} />
            <text x="668" y={y + 24} fontFamily="ui-monospace, monospace" fontSize="9" fontWeight="600" fill={accentColor} textAnchor="middle">{statusLabel}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ────────────────────────────────────────────────────────────
   SplitSmart - Group expense
   ──────────────────────────────────────────────────────────── */
function SplitSmartVisual() {
  return (
    <svg viewBox="0 0 800 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
      <rect width="800" height="360" fill={BG} />
      <rect x="0" y="0" width="800" height="56" fill={CARD} />
      <rect x="0" y="55" width="800" height="1" fill={LINE} />
      <text x="24" y="34" fontFamily="ui-sans-serif, system-ui" fontSize="15" fontWeight="600" fill={INK}>SplitSmart</text>
      <text x="24" y="48" fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT}>Goa Trip 2026</text>
      <rect x="680" y="16" width="92" height="24" rx="5" fill={ACCENT} />
      <text x="726" y="32" fontFamily="ui-monospace, monospace" fontSize="11" fontWeight="600" fill="#FFFFFF" textAnchor="middle">+ Add</text>

      {/* Total card */}
      <rect x="24" y="80" width="270" height="100" rx="10" fill={CARD} stroke={LINE} />
      <text x="40" y="104" fontFamily="ui-monospace, monospace" fontSize="10" fontWeight="600" fill={SOFT} letterSpacing="0.1em">TRIP TOTAL</text>
      <text x="40" y="146" fontFamily="ui-sans-serif, system-ui" fontSize="32" fontWeight="600" fill={INK}>₹42,180</text>
      <text x="40" y="166" fontFamily="ui-monospace, monospace" fontSize="11" fill={SOFT}>8 expenses • 5 people</text>

      {/* Settle-up card */}
      <rect x="306" y="80" width="394" height="100" rx="10" fill={CARD} stroke={LINE} />
      <text x="322" y="104" fontFamily="ui-sans-serif, system-ui" fontSize="12" fontWeight="600" fill={INK}>Settle up</text>

      <circle cx="338" cy="140" r="14" fill={ACCENT_LIGHT} />
      <text x="338" y="145" fontFamily="ui-sans-serif, system-ui" fontSize="11" fontWeight="600" fill={ACCENT} textAnchor="middle">A</text>
      <text x="362" y="138" fontFamily="ui-sans-serif, system-ui" fontSize="12" fontWeight="500" fill={INK}>Aman</text>
      <text x="362" y="152" fontFamily="ui-monospace, monospace" fontSize="11" fill="#047857">gets back ₹2,340</text>
      <text x="630" y="146" fontFamily="ui-monospace, monospace" fontSize="11" fill={SOFT} textAnchor="end">→ Riya</text>

      <line x1="322" y1="170" x2="684" y2="170" stroke={LINE} />

      {/* Recent expenses */}
      <text x="24" y="206" fontFamily="ui-sans-serif, system-ui" fontSize="13" fontWeight="600" fill={INK}>Recent expenses</text>

      <rect x="24" y="220" width="676" height="36" rx="6" fill={CARD} stroke={LINE} />
      <text x="40" y="242" fontFamily="ui-sans-serif, system-ui" fontSize="12" fontWeight="500" fill={INK}>Hotel - Casa de Goa (3 nights)</text>
      <text x="660" y="242" fontFamily="ui-monospace, monospace" fontSize="12" fontWeight="600" fill={INK} textAnchor="end">₹18,000</text>
      <text x="40" y="252" fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT}>paid by Riya</text>

      <rect x="24" y="262" width="676" height="36" rx="6" fill={CARD} stroke={LINE} />
      <text x="40" y="284" fontFamily="ui-sans-serif, system-ui" fontSize="12" fontWeight="500" fill={INK}>Bike rental (4 bikes)</text>
      <text x="660" y="284" fontFamily="ui-monospace, monospace" fontSize="12" fontWeight="600" fill={INK} textAnchor="end">₹6,400</text>
      <text x="40" y="294" fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT}>paid by Aman</text>

      <rect x="24" y="304" width="676" height="36" rx="6" fill={CARD} stroke={LINE} />
      <text x="40" y="326" fontFamily="ui-sans-serif, system-ui" fontSize="12" fontWeight="500" fill={INK}>{"Dinner at Britto's"}</text>
      <text x="660" y="326" fontFamily="ui-monospace, monospace" fontSize="12" fontWeight="600" fill={INK} textAnchor="end">₹4,820</text>
      <text x="40" y="336" fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT}>paid by Karan</text>
    </svg>
  );
}

/* ────────────────────────────────────────────────────────────
   RentSafe - Rental agreement generator
   ──────────────────────────────────────────────────────────── */
function RentSafeVisual() {
  return (
    <svg viewBox="0 0 800 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
      <rect width="800" height="360" fill={BG} />
      <rect x="0" y="0" width="800" height="56" fill={CARD} />
      <rect x="0" y="55" width="800" height="1" fill={LINE} />
      <text x="24" y="34" fontFamily="ui-sans-serif, system-ui" fontSize="15" fontWeight="600" fill={INK}>RentSafe</text>

      {/* Document preview */}
      <rect x="80" y="80" width="640" height="260" rx="6" fill={CARD} stroke={LINE} />
      <rect x="100" y="100" width="600" height="1" fill={LINE} />

      <text x="120" y="130" fontFamily="ui-sans-serif, system-ui" fontSize="18" fontWeight="700" fill={INK} textAnchor="middle" transform="translate(280 0)">RENTAL AGREEMENT</text>
      <text x="120" y="148" fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT} textAnchor="middle" transform="translate(280 0)">Generated on 10 Jan 2026</text>

      <line x1="120" y1="166" x2="680" y2="166" stroke={LINE} />

      <text x="120" y="188" fontFamily="ui-sans-serif, system-ui" fontSize="11" fontWeight="600" fill={TEXT}>PARTIES</text>
      <text x="120" y="206" fontFamily="ui-sans-serif, system-ui" fontSize="11" fill={TEXT}>Landlord:  Mr. Vikram Mehta</text>
      <text x="120" y="222" fontFamily="ui-sans-serif, system-ui" fontSize="11" fill={TEXT}>Tenant:    Ms. Priya Sharma</text>

      <text x="400" y="188" fontFamily="ui-sans-serif, system-ui" fontSize="11" fontWeight="600" fill={TEXT}>PROPERTY</text>
      <text x="400" y="206" fontFamily="ui-sans-serif, system-ui" fontSize="11" fill={TEXT}>Flat 302, Sai Residency</text>
      <text x="400" y="222" fontFamily="ui-sans-serif, system-ui" fontSize="11" fill={TEXT}>HSR Layout, Bangalore</text>

      <line x1="120" y1="240" x2="680" y2="240" stroke={LINE} />

      <text x="120" y="262" fontFamily="ui-sans-serif, system-ui" fontSize="11" fontWeight="600" fill={TEXT}>TERMS</text>
      <text x="120" y="280" fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT}>Monthly rent: ₹22,000  •  Security: ₹44,000  •  Lock-in: 11 months</text>
      <text x="120" y="296" fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT}>Tenancy: 01 Feb 2026 to 31 Jan 2027  •  Notice period: 2 months</text>

      {/* Signature boxes */}
      <rect x="120" y="310" width="240" height="22" rx="3" fill="none" stroke={LINE} strokeDasharray="3,3" />
      <text x="240" y="324" fontFamily="ui-sans-serif, system-ui" fontSize="10" fontStyle="italic" fill={SOFT} textAnchor="middle">- Vikram Mehta -</text>

      <rect x="440" y="310" width="240" height="22" rx="3" fill="none" stroke={ACCENT} strokeDasharray="3,3" />
      <text x="560" y="324" fontFamily="ui-sans-serif, system-ui" fontSize="10" fontStyle="italic" fill={ACCENT} textAnchor="middle">- Priya Sharma ✓ -</text>

      <text x="680" y="190" fontFamily="ui-monospace, monospace" fontSize="9" fontWeight="600" fill="#047857" textAnchor="end">SIGNED</text>
    </svg>
  );
}

/* ────────────────────────────────────────────────────────────
   EMIwise - Loan portfolio dashboard
   ──────────────────────────────────────────────────────────── */
function EMIwiseVisual() {
  // Donut chart segments
  const cx = 120, cy = 200, r = 60, ir = 40;
  const segments = [
    { value: 45, color: ACCENT },
    { value: 30, color: "#3B82F6" },
    { value: 15, color: "#93C5FD" },
    { value: 10, color: "#DBEAFE" },
  ];
  let cumAngle = -90;
  const arcs = segments.map((s) => {
    const angle = (s.value / 100) * 360;
    const start = cumAngle;
    const end = cumAngle + angle;
    cumAngle = end;
    const startRad = (start * Math.PI) / 180;
    const endRad = (end * Math.PI) / 180;
    const x1 = cx + r * Math.cos(startRad);
    const y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad);
    const y2 = cy + r * Math.sin(endRad);
    const xi1 = cx + ir * Math.cos(endRad);
    const yi1 = cy + ir * Math.sin(endRad);
    const xi2 = cx + ir * Math.cos(startRad);
    const yi2 = cy + ir * Math.sin(startRad);
    const largeArc = angle > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} L ${xi1} ${yi1} A ${ir} ${ir} 0 ${largeArc} 0 ${xi2} ${yi2} Z`;
  });

  return (
    <svg viewBox="0 0 800 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
      <rect width="800" height="360" fill={BG} />
      <rect x="0" y="0" width="800" height="56" fill={CARD} />
      <rect x="0" y="55" width="800" height="1" fill={LINE} />
      <text x="24" y="34" fontFamily="ui-sans-serif, system-ui" fontSize="15" fontWeight="600" fill={INK}>EMIwise</text>
      <text x="24" y="48" fontFamily="ui-monospace, monospace" fontSize="10" fill={SOFT}>Your loan portfolio</text>

      {/* Donut chart */}
      <g>
        {arcs.map((d, i) => (
          <path key={i} d={d} fill={segments[i].color} />
        ))}
        <text x={cx} y={cy - 4} fontFamily="ui-sans-serif, system-ui" fontSize="11" fontWeight="600" fill={SOFT} textAnchor="middle">3 loans</text>
        <text x={cx} y={cy + 14} fontFamily="ui-sans-serif, system-ui" fontSize="14" fontWeight="600" fill={INK} textAnchor="middle">₹18.4L</text>
      </g>

      {/* Legend */}
      <g transform="translate(210 140)">
        <rect x="0" y="0" width="10" height="10" rx="2" fill={ACCENT} />
        <text x="18" y="9" fontFamily="ui-sans-serif, system-ui" fontSize="11" fill={TEXT}>Home loan</text>
        <text x="170" y="9" fontFamily="ui-monospace, monospace" fontSize="11" fontWeight="500" fill={INK} textAnchor="end">45%</text>

        <rect x="0" y="22" width="10" height="10" rx="2" fill="#3B82F6" />
        <text x="18" y="31" fontFamily="ui-sans-serif, system-ui" fontSize="11" fill={TEXT}>Education loan</text>
        <text x="170" y="31" fontFamily="ui-monospace, monospace" fontSize="11" fontWeight="500" fill={INK} textAnchor="end">30%</text>

        <rect x="0" y="44" width="10" height="10" rx="2" fill="#93C5FD" />
        <text x="18" y="53" fontFamily="ui-sans-serif, system-ui" fontSize="11" fill={TEXT}>Car loan</text>
        <text x="170" y="53" fontFamily="ui-monospace, monospace" fontSize="11" fontWeight="500" fill={INK} textAnchor="end">15%</text>

        <rect x="0" y="66" width="10" height="10" rx="2" fill="#DBEAFE" />
        <text x="18" y="75" fontFamily="ui-sans-serif, system-ui" fontSize="11" fill={TEXT}>Personal loan</text>
        <text x="170" y="75" fontFamily="ui-monospace, monospace" fontSize="11" fontWeight="500" fill={INK} textAnchor="end">10%</text>
      </g>

      {/* Right side: EMI summary */}
      <rect x="420" y="100" width="356" height="240" rx="10" fill={CARD} stroke={LINE} />
      <text x="440" y="128" fontFamily="ui-sans-serif, system-ui" fontSize="11" fontWeight="600" fill={SOFT} letterSpacing="0.1em">MONTHLY EMI</text>
      <text x="440" y="166" fontFamily="ui-sans-serif, system-ui" fontSize="32" fontWeight="600" fill={INK}>₹34,210</text>

      <line x1="440" y1="186" x2="756" y2="186" stroke={LINE} />

      <text x="440" y="208" fontFamily="ui-sans-serif, system-ui" fontSize="11" fontWeight="600" fill={SOFT} letterSpacing="0.1em">TOTAL INTEREST LEFT</text>
      <text x="440" y="232" fontFamily="ui-sans-serif, system-ui" fontSize="22" fontWeight="600" fill={INK}>₹4.2L</text>

      <line x1="440" y1="252" x2="756" y2="252" stroke={LINE} />

      <text x="440" y="274" fontFamily="ui-sans-serif, system-ui" fontSize="11" fontWeight="600" fill={SOFT} letterSpacing="0.1em">PAYOFF DATE</text>
      <text x="440" y="298" fontFamily="ui-sans-serif, system-ui" fontSize="18" fontWeight="600" fill={INK}>Aug 2034</text>

      <rect x="440" y="308" width="120" height="22" rx="4" fill={ACCENT} />
      <text x="500" y="323" fontFamily="ui-monospace, monospace" fontSize="10" fontWeight="600" fill="#FFFFFF" textAnchor="middle">+ Simulate prepayment</text>
    </svg>
  );
}

function DefaultVisual() {
  return (
    <svg viewBox="0 0 800 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
      <rect width="800" height="360" fill={BG} />
      <rect x="40" y="40" width="720" height="280" rx="12" fill={CARD} stroke={LINE} />
      <text x="400" y="186" fontFamily="ui-sans-serif, system-ui" fontSize="14" fill={SOFT} textAnchor="middle">Project preview</text>
    </svg>
  );
}
