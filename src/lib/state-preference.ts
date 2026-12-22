import { JURISDICTIONS } from "../services-data";

export const STATE_PREF_STORAGE_KEY = "sewanadu_selected_state";
export const STATE_PREF_EVENT = "sewanadu:state-changed";

const VALID_STATE_IDS = new Set(JURISDICTIONS.map((j) => j.id));

export function readPreferredStateId(): string {
  if (typeof window === "undefined") return "ALL";
  try {
    const saved = window.localStorage.getItem(STATE_PREF_STORAGE_KEY);
    if (saved && (saved === "ALL" || VALID_STATE_IDS.has(saved))) {
      return saved;
    }
  } catch {
    /* ignore storage errors */
  }
  return "ALL";
}

export function savePreferredStateId(stateId: string): string {
  const normalized = stateId === "ALL" || VALID_STATE_IDS.has(stateId) ? stateId : "ALL";
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STATE_PREF_STORAGE_KEY, normalized);
    } catch {
      /* ignore storage errors */
    }
    try {
      window.dispatchEvent(new CustomEvent(STATE_PREF_EVENT, { detail: normalized }));
    } catch {
      /* ignore event errors */
    }
  }
  return normalized;
}

export function getJurisdictionName(stateId: string): string {
  if (stateId === "ALL") return "All India";
  return JURISDICTIONS.find((j) => j.id === stateId)?.name || "All India";
}
