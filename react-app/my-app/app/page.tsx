"use client";

import Image from "next/image";
import { useState, useEffect, useRef, useMemo } from "react";

// --- Custom Interfaces ---

interface Building {
  id: string;
  name: string;
  qty: number;
  baseCost: number;
  cost: number;
  baseCps: number;
  desc: string;
  icon: React.ReactNode;
}

interface Upgrade {
  id: string;
  name: string;
  cost: number;
  purchased: boolean;
  desc: string;
  reqType: "building" | "cookies" | "clicks";
  reqId?: string;
  reqQty?: number;
  reqValue?: number;
  icon: React.ReactNode;
}

interface Achievement {
  id: string;
  name: string;
  desc: string;
  unlocked: boolean;
  reqType: "cookies" | "clicks" | "building";
  reqValue: number;
  reqId?: string;
}

interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  tr: number;
  size: number;
}

interface ActiveEffect {
  id: string;
  name: string;
  multiplier: number;
  duration: number; // in seconds
  maxDuration: number;
}

interface NotificationToast {
  id: string;
  title: string;
  text: string;
}

export default function Home() {
  // --- Hydration Safety Guard ---
  const [mounted, setMounted] = useState(false);

  // --- Core Game State ---
  const [cookies, setCookies] = useState(0);
  const [totalBaked, setTotalBaked] = useState(0);
  const [clicksCount, setClicksCount] = useState(0);
  const [goldenClicks, setGoldenClicks] = useState(0);
  const [bakeryName, setBakeryName] = useState("My Bakery");
  const [isEditingName, setIsEditingName] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeTab, setActiveTab] = useState<"stats" | "achievements" | "settings">("stats");
  const [mobileView, setMobileView] = useState<"bake" | "stats" | "shop">("bake");

  // Keep sound state in a ref to avoid stale closures in Web Audio callbacks
  const soundEnabledRef = useRef(soundEnabled);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // --- Visuals & Effects State ---
  const [cookiePress, setCookiePress] = useState(false);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [notifications, setNotifications] = useState<NotificationToast[]>([]);
  
  // Golden Cookie State
  const [goldenCookie, setGoldenCookie] = useState<{ x: number; y: number; id: number } | null>(null);
  const [activeEffects, setActiveEffects] = useState<ActiveEffect[]>([]);

  // Unique counters for lists
  const textIdCounter = useRef(0);
  const particleIdCounter = useRef(0);
  const goldenTimerRef = useRef<NodeJS.Timeout | null>(null);

  // --- Base Data Definitions ---

  // Buildings definitions
  const [buildings, setBuildings] = useState<Building[]>([
    {
      id: "cursor",
      name: "Cursor",
      qty: 0,
      baseCost: 15,
      cost: 15,
      baseCps: 0.1,
      desc: "Autoclicks once every 10 seconds.",
      icon: (
        <svg className="w-5 h-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
        </svg>
      )
    },
    {
      id: "grandma",
      name: "Grandma",
      qty: 0,
      baseCost: 100,
      cost: 100,
      baseCps: 1,
      desc: "A nice grandma to bake more cookies.",
      icon: (
        <svg className="w-5 h-5 text-pink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      )
    },
    {
      id: "farm",
      name: "Farm",
      qty: 0,
      baseCost: 1100,
      cost: 1100,
      baseCps: 8,
      desc: "Grows cookie plants from cookie seeds.",
      icon: (
        <svg className="w-5 h-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      )
    },
    {
      id: "mine",
      name: "Mine",
      qty: 0,
      baseCost: 12000,
      cost: 12000,
      baseCps: 47,
      desc: "Mines cookie dough and chocolate chips.",
      icon: (
        <svg className="w-5 h-5 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
      )
    },
    {
      id: "factory",
      name: "Factory",
      qty: 0,
      baseCost: 130000,
      cost: 130000,
      baseCps: 260,
      desc: "Mass produces cookies in automated lines.",
      icon: (
        <svg className="w-5 h-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      )
    },
    {
      id: "bank",
      name: "Bank",
      qty: 0,
      baseCost: 1400000,
      cost: 1400000,
      baseCps: 1400,
      desc: "Generates cookie loans and interest.",
      icon: (
        <svg className="w-5 h-5 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    {
      id: "temple",
      name: "Temple",
      qty: 0,
      baseCost: 20000000,
      cost: 20000000,
      baseCps: 7800,
      desc: "Enshrines baking spirits for heavenly dough.",
      icon: (
        <svg className="w-5 h-5 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
        </svg>
      )
    },
    {
      id: "wizard",
      name: "Wizard Tower",
      qty: 0,
      baseCost: 330000000,
      cost: 330000000,
      baseCps: 44000,
      desc: "Summons mystical baking spells.",
      icon: (
        <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
        </svg>
      )
    }
  ]);

  // Upgrades definitions
  const [upgrades, setUpgrades] = useState<Upgrade[]>([
    {
      id: "click_gloves",
      name: "Baking Gloves",
      cost: 150,
      purchased: false,
      desc: "+1 Cookies per manual click.",
      reqType: "clicks",
      reqValue: 10,
      icon: (
        <svg className="w-5 h-5 text-amber-100" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
        </svg>
      )
    },
    {
      id: "click_rolling",
      name: "Heavy Rolling Pin",
      cost: 1000,
      purchased: false,
      desc: "+5 Cookies per manual click.",
      reqType: "clicks",
      reqValue: 100,
      icon: (
        <svg className="w-5 h-5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H17" />
        </svg>
      )
    },
    {
      id: "cursor_reinforced",
      name: "Reinforced Clefts",
      cost: 100,
      purchased: false,
      desc: "Cursors are twice as efficient.",
      reqType: "building",
      reqId: "cursor",
      reqQty: 1,
      icon: (
        <svg className="w-5 h-5 text-amber-500 border border-amber-500 rounded-sm p-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" />
        </svg>
      )
    },
    {
      id: "cursor_ambidextrous",
      name: "Ambidextrous",
      cost: 400,
      purchased: false,
      desc: "Cursors are twice as efficient.",
      reqType: "building",
      reqId: "cursor",
      reqQty: 1,
      icon: (
        <div className="relative w-5 h-5">
          <svg className="w-4 h-4 text-amber-500 absolute top-0 left-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2z" />
          </svg>
          <svg className="w-4 h-4 text-amber-400 absolute bottom-0 right-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2z" />
          </svg>
        </div>
      )
    },
    {
      id: "cursor_steel",
      name: "Steel-plated Clefts",
      cost: 10000,
      purchased: false,
      desc: "Cursors are twice as efficient.",
      reqType: "building",
      reqId: "cursor",
      reqQty: 5,
      icon: (
        <svg className="w-5 h-5 text-slate-300 border border-slate-300 rounded-sm p-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2z" />
        </svg>
      )
    },
    {
      id: "grandma_forwards",
      name: "Forwards from Grandma",
      cost: 1000,
      purchased: false,
      desc: "Grandmas are twice as efficient.",
      reqType: "building",
      reqId: "grandma",
      reqQty: 1,
      icon: (
        <svg className="w-5 h-5 text-pink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      )
    },
    {
      id: "farm_hoe",
      name: "Cheap Hoe",
      cost: 11000,
      purchased: false,
      desc: "Farms are twice as efficient.",
      reqType: "building",
      reqId: "farm",
      reqQty: 1,
      icon: (
        <svg className="w-5 h-5 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
      )
    },
    {
      id: "mouse_plastic",
      name: "Plastic Mouse",
      cost: 50000,
      purchased: false,
      desc: "Click power +1% of your total CPS.",
      reqType: "cookies",
      reqValue: 500,
      icon: (
        <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      )
    },
    {
      id: "mouse_iron",
      name: "Iron Mouse",
      cost: 5000000,
      purchased: false,
      desc: "Click power +2% of your total CPS.",
      reqType: "cookies",
      reqValue: 10000,
      icon: (
        <svg className="w-5 h-5 text-zinc-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2zm4-14v4" />
        </svg>
      )
    }
  ]);

  // Achievements definitions
  const [achievements, setAchievements] = useState<Achievement[]>([
    { id: "bake_1", name: "Wake and Bake", desc: "Bake 1 cookie.", unlocked: false, reqType: "cookies", reqValue: 1 },
    { id: "bake_100", name: "Making Dough", desc: "Bake 100 cookies.", unlocked: false, reqType: "cookies", reqValue: 100 },
    { id: "bake_10k", name: "Cookie Monster", desc: "Bake 10,000 cookies.", unlocked: false, reqType: "cookies", reqValue: 10000 },
    { id: "bake_1m", name: "Cookie Overlord", desc: "Bake 1,000,000 cookies.", unlocked: false, reqType: "cookies", reqValue: 1000000 },
    { id: "click_10", name: "Clicker Novice", desc: "Click the big cookie 10 times.", unlocked: false, reqType: "clicks", reqValue: 10 },
    { id: "click_100", name: "Clicker Pro", desc: "Click the big cookie 100 times.", unlocked: false, reqType: "clicks", reqValue: 100 },
    { id: "click_1000", name: "Clicker Elite", desc: "Click the big cookie 1,000 times.", unlocked: false, reqType: "clicks", reqValue: 1000 },
    { id: "own_5_grandmas", name: "Grandma's Friend", desc: "Own 5 Grandmas.", unlocked: false, reqType: "building", reqValue: 5, reqId: "grandma" },
    { id: "own_5_factories", name: "Industrial Revolution", desc: "Own 5 Factories.", unlocked: false, reqType: "building", reqValue: 5, reqId: "factory" },
    { id: "gold_click", name: "Golden Touch", desc: "Click a Golden Cookie.", unlocked: false, reqType: "building", reqValue: 1, reqId: "golden_cookie_clicks" } // custom check
  ]);

  // --- Web Audio Retro Synthesizer ---

  const playSound = (type: "click" | "buy" | "golden" | "achievement") => {
    if (typeof window === "undefined" || !soundEnabledRef.current) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const now = ctx.currentTime;

      if (type === "click") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = "triangle";
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(700, now + 0.06);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.06);
      } else if (type === "buy") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.07); // E5
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.setValueAtTime(0.08, now + 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === "golden") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = "sine";
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.35); // D6
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.45);
      } else if (type === "achievement") {
        const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
        notes.forEach((freq, idx) => {
          const oscNode = ctx.createOscillator();
          const gainNode = ctx.createGain();
          oscNode.connect(gainNode);
          gainNode.connect(ctx.destination);
          oscNode.type = "triangle";
          oscNode.frequency.setValueAtTime(freq, now + idx * 0.1);
          gainNode.gain.setValueAtTime(0.06, now + idx * 0.1);
          gainNode.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.22);
          oscNode.start(now + idx * 0.1);
          oscNode.stop(now + idx * 0.1 + 0.22);
        });
      }
    } catch (e) {
      console.error("Web Audio synth failed", e);
    }
  };

  // --- Dynamic Stats Calculations (Dynamic Engine) ---

  const baseCps = useMemo(() => {
    return buildings.reduce((acc, b) => {
      // Find upgrade factors for this building
      let factor = 1;
      if (b.id === "cursor") {
        if (upgrades.find(u => u.id === "cursor_reinforced")?.purchased) factor *= 2;
        if (upgrades.find(u => u.id === "cursor_ambidextrous")?.purchased) factor *= 2;
        if (upgrades.find(u => u.id === "cursor_steel")?.purchased) factor *= 2;
      } else if (b.id === "grandma") {
        if (upgrades.find(u => u.id === "grandma_forwards")?.purchased) factor *= 2;
      } else if (b.id === "farm") {
        if (upgrades.find(u => u.id === "farm_hoe")?.purchased) factor *= 2;
      }
      return acc + b.qty * b.baseCps * factor;
    }, 0);
  }, [buildings, upgrades]);

  const activeMultiplier = useMemo(() => {
    return activeEffects.reduce((acc, eff) => acc * eff.multiplier, 1);
  }, [activeEffects]);

  const cookiesPerSecond = useMemo(() => {
    return baseCps * activeMultiplier;
  }, [baseCps, activeMultiplier]);

  const clickPower = useMemo(() => {
    let base = 1;
    // Additive glove/rolling pin upgrades
    if (upgrades.find(u => u.id === "click_gloves")?.purchased) base += 1;
    if (upgrades.find(u => u.id === "click_rolling")?.purchased) base += 5;

    // CPS percentage upgrades
    let percentCps = 0;
    if (upgrades.find(u => u.id === "mouse_plastic")?.purchased) percentCps += 0.01;
    if (upgrades.find(u => u.id === "mouse_iron")?.purchased) percentCps += 0.02;

    const extra = percentCps * (baseCps > 0 ? baseCps : 0);
    return Math.floor(base + extra);
  }, [upgrades, baseCps]);

  // Available upgrades (unlocked but not purchased)
  const availableUpgrades = useMemo(() => {
    return upgrades.filter(u => {
      if (u.purchased) return false;
      // Requirement check
      if (u.reqType === "building") {
        const b = buildings.find(x => x.id === u.reqId);
        return b ? b.qty >= (u.reqQty || 0) : false;
      }
      if (u.reqType === "clicks") {
        return clicksCount >= (u.reqValue ?? 0);
      }
      if (u.reqType === "cookies") {
        return totalBaked >= (u.reqValue ?? 0);
      }
      return true;
    });
  }, [upgrades, buildings, clicksCount, totalBaked]);

  // --- Auto-Save and Initial Hydration ---

  useEffect(() => {
    // Read from localStorage inside mounting hook to avoid SSR mismatch
    try {
      const saved = localStorage.getItem("cookie_clicker_save");
      if (saved) {
        const data = JSON.parse(saved);
        if (typeof data.cookies === "number") setCookies(data.cookies);
        if (typeof data.totalBaked === "number") setTotalBaked(data.totalBaked);
        if (typeof data.clicksCount === "number") setClicksCount(data.clicksCount);
        if (typeof data.bakeryName === "string") setBakeryName(data.bakeryName);
        if (typeof data.goldenClicks === "number") setGoldenClicks(data.goldenClicks);
        if (typeof data.soundEnabled === "boolean") setSoundEnabled(data.soundEnabled);

        if (data.buildings && Array.isArray(data.buildings)) {
          setBuildings(prev =>
            prev.map(b => {
              const savedB = data.buildings.find((x: any) => x.id === b.id);
              if (savedB && typeof savedB.qty === "number") {
                const qty = savedB.qty;
                const cost = Math.floor(b.baseCost * Math.pow(1.15, qty));
                return { ...b, qty, cost };
              }
              return b;
            })
          );
        }

        if (data.upgrades && Array.isArray(data.upgrades)) {
          setUpgrades(prev =>
            prev.map(u => ({
              ...u,
              purchased: data.upgrades.includes(u.id)
            }))
          );
        }

        if (data.achievements && Array.isArray(data.achievements)) {
          setAchievements(prev =>
            prev.map(a => ({
              ...a,
              unlocked: data.achievements.includes(a.id)
            }))
          );
        }
      }
    } catch (e) {
      console.error("Load save state failed", e);
    }
    setMounted(true);
  }, []);

  // Save game helper
  const saveGame = (silent = false) => {
    try {
      const saveData = {
        cookies,
        totalBaked,
        clicksCount,
        goldenClicks,
        bakeryName,
        soundEnabled,
        buildings: buildings.map(b => ({ id: b.id, qty: b.qty })),
        upgrades: upgrades.filter(u => u.purchased).map(u => u.id),
        achievements: achievements.filter(a => a.unlocked).map(a => a.id)
      };
      localStorage.setItem("cookie_clicker_save", JSON.stringify(saveData));
      if (!silent) {
        triggerNotification("Game Saved", "Your bakery progress has been backed up!");
      }
    } catch (e) {
      console.error("Saving game failed", e);
    }
  };

  // Auto-save every 10s
  useEffect(() => {
    if (!mounted) return;
    const interval = setInterval(() => {
      saveGame(true);
    }, 10000);
    return () => clearInterval(interval);
  }, [mounted, cookies, totalBaked, clicksCount, goldenClicks, bakeryName, soundEnabled, buildings, upgrades, achievements]);

  // Reset Game Helper
  const resetGame = () => {
    if (confirm("Are you absolutely sure you want to reset your bakery? All your cookies, buildings, and achievements will be vaporized!")) {
      localStorage.removeItem("cookie_clicker_save");
      setCookies(0);
      setTotalBaked(0);
      setClicksCount(0);
      setGoldenClicks(0);
      setBakeryName("My Bakery");
      setBuildings(prev => prev.map(b => ({ ...b, qty: 0, cost: b.baseCost })));
      setUpgrades(prev => prev.map(u => ({ ...u, purchased: false })));
      setAchievements(prev => prev.map(a => ({ ...a, unlocked: false })));
      setActiveEffects([]);
      setGoldenCookie(null);
      triggerNotification("Bakery Reset", "Starting from scratch. Bake on!");
    }
  };

  // --- Real-time Game Ticks (10Hz / 100ms) ---

  useEffect(() => {
    if (!mounted) return;
    const interval = setInterval(() => {
      // Add fractional cookies based on CPS / 10
      const cookiesToAdd = cookiesPerSecond / 10;
      if (cookiesToAdd > 0) {
        setCookies(prev => prev + cookiesToAdd);
        setTotalBaked(prev => prev + cookiesToAdd);
      }

      // Decrement active effects
      setActiveEffects(prev => {
        if (prev.length === 0) return prev;
        return prev
          .map(eff => ({ ...eff, duration: Math.max(0, eff.duration - 0.1) }))
          .filter(eff => eff.duration > 0);
      });
    }, 100);

    return () => clearInterval(interval);
  }, [mounted, cookiesPerSecond]);

  // --- Golden Cookie Spawner Logic ---

  useEffect(() => {
    if (!mounted) return;
    
    // Spawn Golden Cookie every 45 to 90 seconds
    const scheduleNextSpawn = () => {
      const delay = Math.random() * (90000 - 45000) + 45000;
      goldenTimerRef.current = setTimeout(() => {
        const x = Math.floor(Math.random() * 80) + 10; // 10% - 90%
        const y = Math.floor(Math.random() * 60) + 20; // 20% - 80%
        setGoldenCookie({ x, y, id: Date.now() });

        // Auto disappear after 15 seconds if not clicked
        setTimeout(() => {
          setGoldenCookie(prev => (prev && prev.id === Date.now() ? null : prev));
        }, 15000);

        scheduleNextSpawn();
      }, delay);
    };

    scheduleNextSpawn();

    return () => {
      if (goldenTimerRef.current) clearTimeout(goldenTimerRef.current);
    };
  }, [mounted]);

  // --- Achievements Checker ---

  useEffect(() => {
    if (!mounted) return;

    let updated = false;
    const nextAchievements = achievements.map(ach => {
      if (ach.unlocked) return ach;

      let meetsReq = false;
      if (ach.reqType === "cookies") {
        meetsReq = totalBaked >= ach.reqValue;
      } else if (ach.reqType === "clicks") {
        meetsReq = clicksCount >= ach.reqValue;
      } else if (ach.reqType === "building") {
        if (ach.reqId === "golden_cookie_clicks") {
          meetsReq = goldenClicks >= ach.reqValue;
        } else {
          const b = buildings.find(x => x.id === ach.reqId);
          meetsReq = b ? b.qty >= ach.reqValue : false;
        }
      }

      if (meetsReq) {
        updated = true;
        triggerNotification("Achievement Unlocked!", ach.name);
        playSound("achievement");
        return { ...ach, unlocked: true };
      }
      return ach;
    });

    if (updated) {
      setAchievements(nextAchievements);
    }
  }, [totalBaked, clicksCount, buildings, goldenClicks, mounted]);

  // --- Notification Toast Manager ---

  const triggerNotification = (title: string, text: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setNotifications(prev => [...prev, { id, title, text }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  // --- Interactive Handlers ---

  // Main Cookie Clicking Handler
  const handleCookieClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    playSound("click");
    setCookies(prev => prev + clickPower);
    setTotalBaked(prev => prev + clickPower);
    setClicksCount(prev => prev + 1);

    // Dynamic press effect
    setCookiePress(true);
    setTimeout(() => setCookiePress(false), 80);

    // Get click location relative to cookie element
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Spawn floating "+X" text at click point
    const textId = textIdCounter.current++;
    setFloatingTexts(prev => [...prev, { id: textId, x, y, text: `+${clickPower}` }]);
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(t => t.id !== textId));
    }, 800);

    // Spawn 5 particle crumbles flying in random directions
    const newParticles: Particle[] = [];
    for (let i = 0; i < 5; i++) {
      const particleId = particleIdCounter.current++;
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * 80 + 40;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist;
      const tr = Math.random() * 360;
      const size = Math.random() * 8 + 4;
      newParticles.push({ id: particleId, x, y, tx, ty, tr, size });
    }
    setParticles(prev => [...prev, ...newParticles]);
    setTimeout(() => {
      setParticles(prev => prev.filter(p => !newParticles.some(np => np.id === p.id)));
    }, 600);
  };

  // Golden Cookie Click Handler
  const handleGoldenCookieClick = () => {
    if (!goldenCookie) return;
    playSound("golden");
    setGoldenClicks(prev => prev + 1);
    setGoldenCookie(null);

    // Choose effect randomly
    const rand = Math.random();
    if (rand < 0.5) {
      // Frenzy: 7x CPS for 77s
      const duration = 77;
      const newEffect: ActiveEffect = {
        id: "frenzy",
        name: "Frenzy (7x CPS)",
        multiplier: 7,
        duration,
        maxDuration: duration
      };
      setActiveEffects(prev => {
        // Remove existing frenzy if active
        const filtered = prev.filter(e => e.id !== "frenzy");
        return [...filtered, newEffect];
      });
      triggerNotification("Golden Frenzy!", "Cookie production multiplied by 7 for 77 seconds!");
    } else {
      // Lucky: Instant cookies
      const maxGain = cookies * 0.15 + 13;
      const baseCpsValue = cookiesPerSecond > 0 ? cookiesPerSecond : 1;
      const maxCpsGain = baseCpsValue * 900; // 15 mins of cookies
      const prize = Math.floor(Math.min(maxGain, maxCpsGain) + 15);
      setCookies(prev => prev + prize);
      setTotalBaked(prev => prev + prize);
      triggerNotification("Lucky Break!", `Instant windfalls of +${formatCookies(prize)} cookies!`);
    }
  };

  // Shop Buying Handlers
  const buyBuilding = (buildingId: string) => {
    const b = buildings.find(x => x.id === buildingId);
    if (!b || cookies < b.cost) return;

    playSound("buy");
    setCookies(prev => prev - b.cost);
    setBuildings(prev =>
      prev.map(item => {
        if (item.id === buildingId) {
          const newQty = item.qty + 1;
          const nextCost = Math.floor(item.baseCost * Math.pow(1.15, newQty));
          return { ...item, qty: newQty, cost: nextCost };
        }
        return item;
      })
    );
  };

  const buyUpgrade = (upgradeId: string) => {
    const u = upgrades.find(x => x.id === upgradeId);
    if (!u || cookies < u.cost) return;

    playSound("buy");
    setCookies(prev => prev - u.cost);
    setUpgrades(prev =>
      prev.map(item => {
        if (item.id === upgradeId) {
          return { ...item, purchased: true };
        }
        return item;
      })
    );
  };

  // --- Format Utilities ---

  const formatCookies = (num: number): string => {
    if (num < 1000000) {
      return Math.floor(num).toLocaleString("en-US");
    }
    const units = ["Million", "Billion", "Trillion", "Quadrillion", "Quintillion"];
    const unitIdx = Math.floor(Math.log10(num) / 3) - 2;
    if (unitIdx >= 0 && unitIdx < units.length) {
      const scale = Math.pow(10, (unitIdx + 2) * 3);
      const scaled = num / scale;
      return `${scaled.toFixed(2)} ${units[unitIdx]}`;
    }
    return num.toExponential(2);
  };

  const formatCps = (num: number): string => {
    if (num < 100) return num.toFixed(1);
    return formatCookies(num);
  };

  // --- Loading Shield ---
  if (!mounted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#0d0907]">
        <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 font-semibold text-amber-500/80 animate-pulse tracking-wide">Heating up the ovens...</p>
      </div>
    );
  }

  return (
    <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-4 md:py-6 flex flex-col justify-between select-none relative">
      
      {/* Toast Notification Box */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none max-w-sm w-full">
        {notifications.map(n => (
          <div
            key={n.id}
            className="w-full glass-panel border-l-4 border-l-amber-500 p-4 rounded shadow-2xl flex flex-col gap-0.5 animate-slide-in pointer-events-auto backdrop-blur-xl animate-[slideIn_0.3s_cubic-bezier(0.16,1,0.3,1)_forwards]"
          >
            <h4 className="font-bold text-amber-400 text-sm tracking-wide">{n.title}</h4>
            <p className="text-xs text-stone-300 font-medium">{n.text}</p>
          </div>
        ))}
      </div>

      {/* Golden Cookie */}
      {goldenCookie && (
        <div
          className="golden-cookie absolute w-16 h-16 rounded-full overflow-hidden flex items-center justify-center transition-all duration-300"
          style={{
            left: `${goldenCookie.x}%`,
            top: `${goldenCookie.y}%`,
          }}
          onClick={handleGoldenCookieClick}
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-amber-600 via-yellow-400 to-amber-200 animate-pulse rounded-full opacity-80 border-2 border-yellow-200 shadow-yellow-500 shadow-2xl"></div>
          {/* Sparkles Overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <svg className="w-10 h-10 text-white animate-spin" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l2.4 7.2h7.6l-6.2 4.5 2.4 7.3-6.2-4.5-6.2 4.5 2.4-7.3-6.2-4.5h7.6z" />
            </svg>
          </div>
        </div>
      )}

      {/* Game Layout Wrapper */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 flex-1 min-h-[calc(100vh-6rem)]">
        
        {/* --- LEFT PANEL: THE GIANT COOKIE --- */}
        <section className={`md:col-span-4 flex flex-col items-center justify-between py-6 rounded-2xl glass-panel p-6 border border-stone-800 relative overflow-hidden ${mobileView !== "bake" ? "hidden md:flex" : "flex"}`}>
          {/* Grid sunburst background behind cookie */}
          <div className="cookie-sunburst absolute w-[400px] h-[400px] rounded-full top-[15%] pointer-events-none opacity-60 z-0"></div>

          {/* Bakery Title Banner */}
          <div className="w-full text-center z-10 flex flex-col items-center gap-1">
            <div className="flex items-center gap-2">
              {isEditingName ? (
                <input
                  type="text"
                  value={bakeryName}
                  onChange={(e) => setBakeryName(e.target.value.substring(0, 20))}
                  onBlur={() => setIsEditingName(false)}
                  onKeyDown={(e) => e.key === "Enter" && setIsEditingName(false)}
                  className="bg-stone-900 border border-amber-600 rounded px-2 py-0.5 text-center text-lg font-bold text-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-500 w-44"
                  autoFocus
                />
              ) : (
                <h2 className="text-xl font-extrabold tracking-wide text-stone-200 cursor-pointer hover:text-amber-400 transition-colors flex items-center gap-1.5" onClick={() => setIsEditingName(true)}>
                  {bakeryName}
                  <svg className="w-3.5 h-3.5 opacity-40 hover:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </h2>
              )}
            </div>
            <p className="text-xs text-stone-400 font-mono tracking-widest uppercase">Bakery</p>
          </div>

          {/* Cookie Stats Display */}
          <div className="text-center z-10 my-4">
            <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight drop-shadow-md">
              {formatCookies(cookies)}
            </h1>
            <p className="text-sm font-semibold text-amber-500/90 mt-1">
              cookies
            </p>
            <p className="text-xs text-stone-400 font-mono mt-1.5 bg-stone-900/60 rounded-full px-3.5 py-1 border border-stone-800/80 inline-block">
              per second: <span className="text-stone-200 font-bold">{formatCps(cookiesPerSecond)}</span>
            </p>
          </div>

          {/* Interactive Giant Cookie Area */}
          <div className="relative w-64 h-64 md:w-72 md:h-72 flex items-center justify-center z-10">
            {/* Ambient Shadow glow */}
            <div className="absolute w-56 h-56 rounded-full bg-amber-900/20 blur-3xl -z-10 animate-pulse"></div>

            {/* Main Clickable Cookie Graphic */}
            <div
              className={`relative cursor-pointer select-none rounded-full overflow-hidden shadow-2xl border-4 border-stone-900/80 w-52 h-52 md:w-56 md:h-56 ${cookiePress ? "cookie-active" : "cookie-idle hover:scale-105"}`}
              onMouseDown={handleCookieClick}
            >
              <Image
                src="/cookie.png"
                alt="Giant Cookie"
                fill
                priority
                className="object-cover pointer-events-none select-none rounded-full scale-[1.02]"
              />
            </div>

            {/* Click Float Numbers Overlay */}
            {floatingTexts.map(t => (
              <span
                key={t.id}
                className="float-number text-yellow-400 text-lg md:text-xl font-black italic select-none"
                style={{
                  left: `${t.x}px`,
                  top: `${t.y}px`
                }}
              >
                {t.text}
              </span>
            ))}

            {/* Click Particles crumbles overlay */}
            {particles.map(p => (
              <div
                key={p.id}
                className="crumble-particle absolute"
                style={{
                  left: `${p.x}px`,
                  top: `${p.y}px`,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  "--tx": `${p.tx}px`,
                  "--ty": `${p.ty}px`,
                  "--tr": `${p.tr}deg`
                } as React.CSSProperties}
              ></div>
            ))}
          </div>

          {/* Golden Active Effects Display */}
          <div className="w-full px-2 z-10 min-h-[48px] flex flex-col gap-1.5 justify-end">
            {activeEffects.map(eff => (
              <div key={eff.id} className="w-full bg-yellow-950/40 border border-yellow-800/40 rounded-lg p-2 flex flex-col gap-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-yellow-500 tracking-wide">{eff.name}</span>
                  <span className="font-mono text-stone-400">{Math.ceil(eff.duration)}s</span>
                </div>
                <div className="w-full bg-stone-950 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-amber-600 to-yellow-400 h-full transition-all duration-100 ease-linear"
                    style={{ width: `${(eff.duration / eff.maxDuration) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* --- CENTER PANEL: STATS, ACHIEVEMENTS, OPTIONS --- */}
        <section className={`md:col-span-4 flex flex-col rounded-2xl glass-panel p-4 md:p-5 border border-stone-800 h-[500px] md:h-auto overflow-hidden ${mobileView !== "stats" ? "hidden md:flex" : "flex"}`}>
          {/* Tab Selection Header */}
          <div className="flex border-b border-stone-800 pb-3 mb-4">
            {(["stats", "achievements", "settings"] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-1.5 text-xs md:text-sm font-extrabold tracking-wider capitalize rounded-lg transition-all ${activeTab === tab ? "bg-amber-900/30 text-amber-400 border border-amber-800/30" : "text-stone-400 hover:text-stone-200 hover:bg-stone-900/30"}`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab Content Panels */}
          <div className="flex-1 overflow-y-auto pr-1">
            
            {/* STATS PANEL */}
            {activeTab === "stats" && (
              <div className="flex flex-col gap-4">
                <div className="bg-stone-900/40 rounded-xl p-4 border border-stone-800/50 flex flex-col gap-3">
                  <h3 className="text-sm font-bold text-amber-500/90 tracking-wide border-b border-stone-800/50 pb-1.5">Baking Performance</h3>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-stone-400 font-medium">Cookies in Bank:</span>
                    <span className="text-stone-200 font-bold">{formatCookies(cookies)}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-stone-400 font-medium">Total Baked (All-time):</span>
                    <span className="text-stone-200 font-bold">{formatCookies(totalBaked)}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-stone-400 font-medium">Cookies Per Second:</span>
                    <span className="text-amber-400 font-bold font-mono">{formatCps(cookiesPerSecond)}</span>
                  </div>
                </div>

                <div className="bg-stone-900/40 rounded-xl p-4 border border-stone-800/50 flex flex-col gap-3">
                  <h3 className="text-sm font-bold text-amber-500/90 tracking-wide border-b border-stone-800/50 pb-1.5">Action Stats</h3>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-stone-400 font-medium">Click Power:</span>
                    <span className="text-stone-200 font-bold">+{formatCookies(clickPower)} / click</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-stone-400 font-medium">Cookie clicks count:</span>
                    <span className="text-stone-200 font-bold">{clicksCount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-stone-400 font-medium">Golden Cookies clicked:</span>
                    <span className="text-stone-200 font-bold">{goldenClicks.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}

            {/* ACHIEVEMENTS PANEL */}
            {activeTab === "achievements" && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                  <h3 className="text-sm font-bold text-amber-500/90 tracking-wide">Unlocked Trophies</h3>
                  <span className="text-xs bg-stone-900 px-2 py-0.5 rounded text-stone-300 font-semibold font-mono">
                    {achievements.filter(a => a.unlocked).length} / {achievements.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {achievements.map(ach => (
                    <div
                      key={ach.id}
                      className={`p-3 rounded-xl flex items-center gap-3 border transition-all ${ach.unlocked ? "bg-amber-950/15 border-amber-900/30 shadow-sm" : "bg-stone-900/20 border-stone-800/40 opacity-50"}`}
                    >
                      {/* Trophy Icon */}
                      <div className={`p-2 rounded-lg ${ach.unlocked ? "bg-gradient-to-br from-amber-500 to-yellow-600 text-stone-950 shadow-md animate-pulse" : "bg-stone-900 text-stone-600"}`}>
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className={`text-xs md:text-sm font-extrabold tracking-wide ${ach.unlocked ? "text-amber-300" : "text-stone-400"}`}>
                          {ach.name}
                        </h4>
                        <p className="text-[10px] md:text-xs text-stone-400 truncate mt-0.5 font-medium">
                          {ach.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SETTINGS PANEL */}
            {activeTab === "settings" && (
              <div className="flex flex-col gap-4">
                <div className="bg-stone-900/40 rounded-xl p-4 border border-stone-800/50 flex flex-col gap-4">
                  <h3 className="text-sm font-bold text-amber-500/90 tracking-wide border-b border-stone-800/50 pb-1.5">Game Options</h3>
                  
                  {/* Audio Toggle */}
                  <div className="flex justify-between items-center">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs md:text-sm font-bold text-stone-200">Retro Audio Synth</span>
                      <span className="text-[10px] md:text-xs text-stone-400">Synthesizes retro chimes in real-time</span>
                    </div>
                    <button
                      onClick={() => setSoundEnabled(prev => !prev)}
                      className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${soundEnabled ? "bg-amber-700 text-white" : "bg-stone-800 text-stone-400"}`}
                    >
                      {soundEnabled ? "Muted: Off" : "Muted: On"}
                    </button>
                  </div>
                </div>

                <div className="bg-stone-900/40 rounded-xl p-4 border border-stone-800/50 flex flex-col gap-3">
                  <h3 className="text-sm font-bold text-amber-500/90 tracking-wide border-b border-stone-800/50 pb-1.5">Data Controls</h3>
                  
                  <div className="grid grid-cols-2 gap-3 mt-1">
                    <button
                      onClick={() => saveGame()}
                      className="px-3 py-2 bg-stone-950 border border-stone-800 rounded-lg hover:border-amber-600 hover:text-amber-400 text-xs font-extrabold text-stone-300 transition-colors shadow-sm"
                    >
                      Save Progress
                    </button>
                    <button
                      onClick={resetGame}
                      className="px-3 py-2 bg-red-950/20 border border-red-900/40 hover:bg-red-950/40 text-red-400 text-xs font-extrabold rounded-lg transition-all shadow-sm"
                    >
                      Reset Game
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* --- RIGHT PANEL: UPGRADES AND BUILDINGS SHOP --- */}
        <section className={`md:col-span-4 flex flex-col rounded-2xl glass-panel p-4 md:p-5 border border-stone-800 h-[500px] md:h-auto overflow-hidden ${mobileView !== "shop" ? "hidden md:flex" : "flex"}`}>
          {/* Shop Header Title */}
          <div className="border-b border-stone-800 pb-3 mb-4 flex justify-between items-center">
            <h2 className="text-base font-extrabold text-stone-200 tracking-wide flex items-center gap-1.5">
              <svg className="w-5 h-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              The Baking Shop
            </h2>
            <span className="text-xs text-stone-400 font-mono font-medium">Auto-Clickers</span>
          </div>

          {/* UPGRADES SECTION shelf (horizontal list at top) */}
          {availableUpgrades.length > 0 && (
            <div className="mb-4 flex flex-col gap-2">
              <span className="text-[10px] font-extrabold text-stone-500 uppercase tracking-widest">Available Upgrades</span>
              <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
                {availableUpgrades.map(up => (
                  <div
                    key={up.id}
                    onClick={() => buyUpgrade(up.id)}
                    className={`relative flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center border cursor-pointer group glass-panel-hover overflow-hidden ${cookies >= up.cost ? "border-amber-500/50 bg-amber-950/10 shimmer-bg" : "border-stone-800/80 bg-stone-950/40 opacity-40 hover:opacity-70"}`}
                  >
                    {up.icon}

                    {/* Simple Tooltip on hover */}
                    <div className="absolute top-12 left-1/2 -translate-x-1/2 w-48 hidden group-hover:flex flex-col bg-stone-950 border border-stone-800 rounded p-2 text-[10px] font-medium text-stone-200 shadow-2xl z-40 gap-1 pointer-events-none">
                      <div className="flex justify-between items-center border-b border-stone-800 pb-1">
                        <span className="font-extrabold text-amber-400">{up.name}</span>
                        <span className="font-bold text-yellow-500">{formatCookies(up.cost)}</span>
                      </div>
                      <span className="text-stone-400">{up.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BUILDINGS LIST (Vertical List) */}
          <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-2.5">
            {buildings.map(b => {
              const canAfford = cookies >= b.cost;
              return (
                <div
                  key={b.id}
                  onClick={() => buyBuilding(b.id)}
                  className={`p-3 rounded-xl flex items-center justify-between border cursor-pointer transition-all duration-200 ${canAfford ? "bg-stone-900/40 border-stone-800/60 hover:bg-stone-900/70 hover:border-amber-600/30 shadow-sm afford-pulse" : "bg-stone-950/20 border-stone-900/50 opacity-40 hover:opacity-60"}`}
                >
                  {/* Left block (icon + text) */}
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-lg ${canAfford ? "bg-stone-900 text-stone-100 shadow" : "bg-stone-950 text-stone-500"}`}>
                      {b.icon}
                    </div>
                    <div>
                      <h4 className={`text-xs md:text-sm font-bold tracking-wide ${canAfford ? "text-stone-100" : "text-stone-400"}`}>
                        {b.name}
                      </h4>
                      <p className="text-[10px] text-stone-400 font-mono mt-0.5">
                        +{formatCps(b.baseCps)} cps &bull; <span className="text-stone-300 font-semibold">{b.qty} owned</span>
                      </p>
                    </div>
                  </div>

                  {/* Right block (price counter) */}
                  <div className="text-right">
                    <span className={`text-xs md:text-sm font-black font-mono tracking-tight ${canAfford ? "text-yellow-400" : "text-red-400/90"}`}>
                      {formatCookies(b.cost)}
                    </span>
                    <p className="text-[10px] text-stone-400 font-mono mt-0.5">cookies</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

      </div>

      {/* --- RESPONSIVE MOBILE NAVIGATION TAB BAR --- */}
      <footer className="mt-4 md:hidden border-t border-stone-800/60 pt-3.5 flex justify-around">
        {(["bake", "stats", "shop"] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setMobileView(tab)}
            className={`px-6 py-2 text-xs font-black tracking-wider uppercase rounded-xl transition-all ${mobileView === tab ? "bg-amber-900/20 text-amber-400 border border-amber-800/20" : "text-stone-400 hover:text-stone-300"}`}
          >
            {tab}
          </button>
        ))}
      </footer>

    </main>
  );
}
