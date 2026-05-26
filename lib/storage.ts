import { MindMap } from "./types";

const STORAGE_KEY = "notemap-data";

export function loadMindMaps(): MindMap[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveMindMaps(maps: MindMap[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(maps));
  } catch (e) {
    console.error("Failed to save mind maps:", e);
  }
}

let idCounter = Date.now();

export function generateId(): string {
  return `id-${++idCounter}-${Math.random().toString(36).slice(2, 8)}`;
}
