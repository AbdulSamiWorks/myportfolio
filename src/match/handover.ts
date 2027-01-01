import { useSyncExternalStore } from "react";

/** A job post that someone pasted into the ask box at the top. The checker picks it up. */
let post = "";
const listeners = new Set<() => void>();

export function handOver(text: string): void {
  post = text;
  for (const listener of listeners) listener();
}

const listen = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export function useHandedOver(): string {
  return useSyncExternalStore(
    listen,
    () => post,
    () => "",
  );
}

/** Nobody asks a question this long. */
export const isJobPost = (text: string): boolean => text.length > 200;
