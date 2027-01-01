import { useMemo, useSyncExternalStore } from "react";
import { useLocation } from "react-router-dom";
import { fromAddress, type Request } from "./match.ts";

const never = () => () => {};

/** What the link asks for, when someone opened one made for their own post. */
export function useRequest(): Request | null {
  const { search } = useLocation();
  // The page was built without any request, so it has to start without one too.
  const started = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  return useMemo(() => (started ? fromAddress(search) : null), [started, search]);
}
