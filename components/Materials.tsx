"use client";

import { useState } from "react";
import { Material, uid, useLocalList } from "@/lib/store";

const CATEGORIES = ["Deck", "One-pager", "Case Study", "Email Template", "Other"];

const emptyForm = { title: "", url: "", category: "Deck", notes: "" };

export default function Materials() {
  const [materials, saveMaterials, loaded] = useLocalList<Material>("materials");
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  if (!loaded) return null;

  const addMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.url.trim()) return;
    const url = form.url.startsWith("http") ? form.url : `https://${form.url}`;
    saveMaterials([
      { id: uid(), ...form, url, createdAt: new Date().toISOString() },
      ...materials,
    ]);
    setForm(emptyForm);
    setShowForm(false);
  };

  const remove = (id: string) => {
    if (confirm("Remove this material?"))
      saveMaterials(materials.filter((m) => m.id !== id));
  };

  const visible = activeCategory
    ? materials.filter((m) => m.category === activeCategory)
    : materials;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          <button
            className={`btn-mini ${activeCategory === null ? "border-blue-500 text-blue-400" : ""}`}
            onClick={() => setActiveCategory(null)}
          >
            All
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`btn-mini ${activeCategory === c ? "border-blue-500 text-blue-400" : ""}`}
              onClick={() => setActiveCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancel" : "+ Add Material"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={addMaterial} className="card grid grid-cols-2 gap-3">
          <input className="input" placeholder="Title *" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className="input" placeholder="Link (Google Slides, PDF, Notion…) *" required value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
          <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <input className="input" placeholder="Notes (when to use it, audience…)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <button className="btn-primary col-span-2" type="submit">Add Material</button>
        </form>
      )}

      {visible.length === 0 ? (
        <p className="text-zinc-500 text-center py-10">
          {materials.length === 0
            ? "No materials yet — save links to your decks, one-pagers, and templates here."
            : "Nothing in this category."}
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {visible.map((m) => (
            <div key={m.id} className="card flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs rounded-full border border-zinc-700 px-2 py-0.5 text-zinc-400">
                  {m.category}
                </span>
                <button className="btn-ghost text-red-400" onClick={() => remove(m.id)}>✕</button>
              </div>
              <a
                href={m.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-400 hover:underline"
              >
                {m.title} ↗
              </a>
              {m.notes && <p className="text-sm text-zinc-500">{m.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
