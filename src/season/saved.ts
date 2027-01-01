const KEY = "season-off";

/** Whether the visitor left the effects on. Private windows can refuse storage: then they are on. */
export function savedOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== "1";
  } catch {
    return true;
  }
}

export function saveOn(on: boolean): void {
  try {
    if (on) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, "1");
  } catch {
    // The switch still works for this visit.
  }
}
