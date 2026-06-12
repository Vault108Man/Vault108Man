"use client";

import { useEffect, useState } from "react";

export const CADENCE_STAGES = [
  "Not Started",
  "Email 1 Sent",
  "Follow-up 1",
  "Follow-up 2",
  "Break-up Email",
  "Replied",
  "Meeting Booked",
  "Won",
  "Lost",
] as const;

export type CadenceStage = (typeof CADENCE_STAGES)[number];

// Days to wait at each stage before the next touch is considered due
export const STAGE_WAIT_DAYS: Partial<Record<CadenceStage, number>> = {
  "Email 1 Sent": 3,
  "Follow-up 1": 4,
  "Follow-up 2": 5,
  "Break-up Email": 7,
};

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  title: string;
  source: string;
  stage: CadenceStage;
  lastTouch: string | null; // ISO date of last email sent
  notes: string;
  createdAt: string;
}

export interface Material {
  id: string;
  title: string;
  url: string;
  category: string;
  notes: string;
  createdAt: string;
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function daysSince(iso: string | null): number | null {
  if (!iso) return null;
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}

export function useLocalList<T>(key: string): [T[], (items: T[]) => void, boolean] {
  const [items, setItems] = useState<T[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // ignore corrupt data
    }
    setLoaded(true);
  }, [key]);

  const save = (next: T[]) => {
    setItems(next);
    localStorage.setItem(key, JSON.stringify(next));
  };

  return [items, save, loaded];
}
