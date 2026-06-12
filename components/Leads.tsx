"use client";

import { useState } from "react";
import {
  CADENCE_STAGES,
  CadenceStage,
  Lead,
  daysSince,
  uid,
  useLocalList,
} from "@/lib/store";

const emptyForm = {
  name: "",
  company: "",
  email: "",
  title: "",
  source: "",
  notes: "",
};

export default function Leads() {
  const [leads, saveLeads, loaded] = useLocalList<Lead>("leads");
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  if (!loaded) return null;

  const addLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      saveLeads(
        leads.map((l) => (l.id === editingId ? { ...l, ...form } : l))
      );
      setEditingId(null);
    } else {
      saveLeads([
        {
          id: uid(),
          ...form,
          stage: "Not Started",
          lastTouch: null,
          createdAt: new Date().toISOString(),
        },
        ...leads,
      ]);
    }
    setForm(emptyForm);
    setShowForm(false);
  };

  const startEdit = (lead: Lead) => {
    setForm({
      name: lead.name,
      company: lead.company,
      email: lead.email,
      title: lead.title,
      source: lead.source,
      notes: lead.notes,
    });
    setEditingId(lead.id);
    setShowForm(true);
  };

  const removeLead = (id: string) => {
    if (confirm("Delete this lead?")) saveLeads(leads.filter((l) => l.id !== id));
  };

  const setStage = (id: string, stage: CadenceStage) => {
    saveLeads(
      leads.map((l) =>
        l.id === id
          ? { ...l, stage, lastTouch: new Date().toISOString() }
          : l
      )
    );
  };

  const q = filter.toLowerCase();
  const visible = leads.filter(
    (l) =>
      l.name.toLowerCase().includes(q) ||
      l.company.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <input
          className="input flex-1"
          placeholder="Search leads…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <button
          className="btn-primary"
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setForm(emptyForm);
          }}
        >
          {showForm ? "Cancel" : "+ Add Lead"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={addLead} className="card grid grid-cols-2 gap-3">
          <input className="input" placeholder="Name *" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input" placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
          <input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input" placeholder="Job title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className="input" placeholder="Source (LinkedIn, referral…)" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} />
          <input className="input" placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <button className="btn-primary col-span-2" type="submit">
            {editingId ? "Save Changes" : "Add Lead"}
          </button>
        </form>
      )}

      {visible.length === 0 ? (
        <p className="text-zinc-500 text-center py-10">
          {leads.length === 0 ? "No leads yet — add your first one." : "No matches."}
        </p>
      ) : (
        <div className="overflow-x-auto card p-0">
          <table className="w-full text-sm">
            <thead className="text-left text-zinc-400 border-b border-zinc-800">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Company</th>
                <th className="p-3">Email</th>
                <th className="p-3">Stage</th>
                <th className="p-3">Last touch</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {visible.map((l) => {
                const d = daysSince(l.lastTouch);
                return (
                  <tr key={l.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/50">
                    <td className="p-3 font-medium">
                      {l.name}
                      {l.title && <div className="text-xs text-zinc-500">{l.title}</div>}
                    </td>
                    <td className="p-3">{l.company}</td>
                    <td className="p-3 text-zinc-400">{l.email}</td>
                    <td className="p-3">
                      <select
                        className="input py-1 text-xs"
                        value={l.stage}
                        onChange={(e) => setStage(l.id, e.target.value as CadenceStage)}
                      >
                        {CADENCE_STAGES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3 text-zinc-400">
                      {d === null ? "—" : d === 0 ? "Today" : `${d}d ago`}
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      <button className="btn-ghost" onClick={() => startEdit(l)}>Edit</button>
                      <button className="btn-ghost text-red-400" onClick={() => removeLead(l.id)}>Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
