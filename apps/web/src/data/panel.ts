/**
 * Live panel chrome: the signed-in coach's brand for the sidebar/theme and the athlete count badge.
 * The count is fetched once per page load and refreshed after data changes.
 */
import { useEffect, useState } from 'react';
import { http } from './http';
import { LIVE } from './live';
import { useSessionUser } from './session';
import { getVersion, subscribe } from './store';

let athleteCount: number | null = null;
let loadedAt = -1;
const waiters = new Set<(n: number) => void>();

function load() {
  if (loadedAt === getVersion()) return;
  loadedAt = getVersion();
  http.get<{ count: number }>('/athletes/?page_size=1').then(
    (p) => {
      athleteCount = p.count;
      waiters.forEach((w) => w(p.count));
    },
    () => {},
  );
}
subscribe(() => waiters.size && load());

export function useLiveAthleteCount(enabled: boolean): number | null {
  const [n, setN] = useState(athleteCount);
  useEffect(() => {
    if (!LIVE || !enabled) return;
    waiters.add(setN);
    load();
    return () => {
      waiters.delete(setN);
    };
  }, [enabled]);
  return LIVE && enabled ? n : null;
}

/** The coach's white-label brand in live mode (null otherwise). */
export function useCoachBrand() {
  const u = useSessionUser();
  return LIVE && u?.role === 'coach' ? u.branding : null;
}
