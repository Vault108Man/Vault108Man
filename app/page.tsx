"use client";

import { useState } from "react";
import Leads from "@/components/Leads";
import Cadence from "@/components/Cadence";
import Materials from "@/components/Materials";

const TABS = [
  { id: "leads", label: "📋 Leads" },
  { id: "cadence", label: "✉️ Cadence" },
  { id: "materials", label: "📁 Materials" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function Home() {
  const [tab, setTab] = useState<TabId>("leads");

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-2xl font-bold">Lead Gen Portal</h1>
        <p className="text-sm text-zinc-500">
          Track leads, stay on top of your email cadence, and keep marketing
          material at hand.
        </p>
      </header>

      <nav className="flex gap-1 mb-6 border-b border-zinc-800">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === t.id
                ? "border-blue-500 text-zinc-100"
                : "border-transparent text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {tab === "leads" && <Leads />}
      {tab === "cadence" && <Cadence />}
      {tab === "materials" && <Materials />}
    </main>
  );
}
