import { useLocalSearchParams } from 'expo-router';

import { useStore } from './store';

/** The tracker named by the route's `id` param, or undefined if it was deleted. */
export function useTracker() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { get } = useStore();
  return get(id);
}
