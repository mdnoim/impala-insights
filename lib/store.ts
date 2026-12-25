"use client";
import { useSyncExternalStore } from "react";
import type { Listing, Locale } from "./types";
import { MAX_COMPARE } from "./config";

export interface SavedReport { id: string; at: string }
export interface AiText { text: string; by: "claude" | "demo" }
export interface AppState {
  favourites: string[];
  compare: string[];
  reports: SavedReport[];
  /** Snapshots of live listings, so cards can be drawn without fetching again. */
  live: Record<string, Listing>;
  summaries: Record<string, AiText>;
}

const KEY = "impala-insights.v1";
const EMPTY: AppState = { favourites: [], compare: [], reports: [], live: {}, summaries: {} };
let state: AppState | null = null;
const listeners = new Set<() => void>();

function read(): AppState {
  if (state) return state;
  try {
    state = { ...EMPTY, ...(JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<AppState>) };
  } catch {
    state = EMPTY;
  }
  return state;
}

function write(next: AppState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode or full storage: the app keeps working for this visit.
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) { state = null; cb(); }
  };
  listeners.add(cb);
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(cb); window.removeEventListener("storage", onStorage); };
}

export const useStore = () => useSyncExternalStore(subscribe, read, () => EMPTY);
const noop = () => () => {};
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

export const store = {
  hasReport: (id: string) => read().reports.some((r) => r.id === id),
  addReport(id: string) {
    if (!store.hasReport(id)) write({ ...read(), reports: [{ id, at: new Date().toISOString() }, ...read().reports] });
  },
  removeReport: (id: string) => write({ ...read(), reports: read().reports.filter((r) => r.id !== id) }),
  toggleFavourite: (id: string) => write({ ...read(), favourites: toggle(read().favourites, id) }),
  /** Returns false when the comparison is already full. */
  toggleCompare(id: string): boolean {
    const { compare } = read();
    if (!compare.includes(id) && compare.length >= MAX_COMPARE) return false;
    write({ ...read(), compare: toggle(compare, id) });
    return true;
  },
  setCompare: (ids: string[]) => write({ ...read(), compare: ids.slice(0, MAX_COMPARE) }),
  saveLive: (l: Listing) => write({ ...read(), live: { ...read().live, [l.id]: l } }),
  saveSummary: (id: string, locale: Locale, s: AiText) =>
    write({ ...read(), summaries: { ...read().summaries, [`${id}:${locale}`]: s } }),
  clear: () => write(EMPTY),
};
