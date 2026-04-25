import { useActor } from "@caffeineai/core-infrastructure";
import { createActor } from "../backend";

/**
 * Direct access to the backend actor for cases that don't need React Query.
 * Prefer useQueries.ts hooks for data fetching.
 */
export function useBackend() {
  const { actor, isFetching } = useActor(createActor);
  return { actor, isReady: !!actor && !isFetching };
}
