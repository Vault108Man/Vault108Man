"use client";

import {
  CADENCE_STAGES,
  CadenceStage,
  Lead,
  STAGE_WAIT_DAYS,
  daysSince,
  useLocalList,
} from "@/lib/store";

const ACTIVE_STAGES: CadenceStage[] = [
  "Not Started",
  "Email 1 Sent",
  "Follow-up 1",
  "Follow-up 2",
  "Break-up Email",
];

const NEXT_STAGE: Partial<Record<CadenceStage, CadenceStage>> = {
  "Not Started": "Email 1 Sent",
  "Email 1 Sent": "Follow-up 1",
  "Follow-up 1": "Follow-up 2",
  "Follow-up 2": "Break-up Email",
};

function dueState(lead: Lead): "due" | "waiting" | "new" {
  if (lead.stage === "Not Started") return "new";
  const wait = STAGE_WAIT_DAYS[lead.stage];
  const d = daysSince(lead.lastTouch);
  if (wait === undefined || d === null) return "waiting";
  return d >= wait ? "due" : "waiting";
}

export default function Cadence() {
  const [leads, saveLeads, loaded] = useLocalList<Lead>("leads");
  if (!loaded) return null;

  const advance = (lead: Lead) => {
    const next = NEXT_STAGE[lead.stage];
    if (!next) return;
    saveLeads(
      leads.map((l) =>
        l.id === lead.id
          ? { ...l, stage: next, lastTouch: new Date().toISOString() }
          : l
      )
    );
  };

  const markOutcome = (lead: Lead, stage: CadenceStage) => {
    saveLeads(
      leads.map((l) =>
        l.id === lead.id
          ? { ...l, stage, lastTouch: new Date().toISOString() }
          : l
      )
    );
  };

  const active = leads.filter((l) => ACTIVE_STAGES.includes(l.stage));
  const dueNow = active.filter((l) => dueState(l) === "due");
  const finished = leads.filter((l) => !ACTIVE_STAGES.includes(l.stage));

  if (leads.length === 0) {
    return (
      <p className="text-zinc-500 text-center py-10">
        Add leads in the Leads tab to start tracking your email cadence.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {dueNow.length > 0 && (
        <div className="card border-amber-500/40">
          <h3 className="font-semibold text-amber-400 mb-1">
            🔔 {dueNow.length} lead{dueNow.length > 1 ? "s" : ""} due for a follow-up
          </h3>
          <p className="text-xs text-zinc-500">
            These have passed the wait window for their current stage.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {ACTIVE_STAGES.map((stage) => {
          const inStage = active.filter((l) => l.stage === stage);
          return (
            <div key={stage} className="card p-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-400 mb-3">
                {stage}{" "}
                <span className="text-zinc-600">({inStage.length})</span>
              </h3>
              <div className="space-y-2">
                {inStage.map((l) => {
                  const state = dueState(l);
                  const d = daysSince(l.lastTouch);
                  const next = NEXT_STAGE[l.stage];
                  return (
                    <div
                      key={l.id}
                      className={`rounded-lg border p-2 text-sm ${
                        state === "due"
                          ? "border-amber-500/60 bg-amber-500/5"
                          : "border-zinc-800 bg-zinc-900/50"
                      }`}
                    >
                      <div className="font-medium">{l.name}</div>
                      <div className="text-xs text-zinc-500">{l.company}</div>
                      <div className="text-xs mt-1">
                        {state === "new" && <span className="text-blue-400">Ready to start</span>}
                        {state === "due" && <span className="text-amber-400">Due — last touch {d}d ago</span>}
                        {state === "waiting" && d !== null && (
                          <span className="text-zinc-500">Sent {d === 0 ? "today" : `${d}d ago`}</span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {next && (
                          <button className="btn-mini" onClick={() => advance(l)}>
                            {l.stage === "Not Started" ? "Sent Email 1" : `Sent ${next}`}
                          </button>
                        )}
                        <button className="btn-mini text-emerald-400" onClick={() => markOutcome(l, "Replied")}>
                          Replied
                        </button>
                        <button className="btn-mini text-red-400" onClick={() => markOutcome(l, "Lost")}>
                          Lost
                        </button>
                      </div>
                    </div>
                  );
                })}
                {inStage.length === 0 && (
                  <p className="text-xs text-zinc-700">Empty</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {finished.length > 0 && (
        <div className="card">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-400 mb-3">
            Out of cadence
          </h3>
          <div className="flex flex-wrap gap-2">
            {finished.map((l) => (
              <div key={l.id} className="rounded-lg border border-zinc-800 px-3 py-1.5 text-sm flex items-center gap-2">
                <span>{l.name}</span>
                <select
                  className="input py-0.5 text-xs"
                  value={l.stage}
                  onChange={(e) => markOutcome(l, e.target.value as CadenceStage)}
                >
                  {CADENCE_STAGES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
