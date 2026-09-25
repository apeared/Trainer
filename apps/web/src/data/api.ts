/**
 * Data API used by the screens. In live mode (`VITE_API_URL` set) calls go to the Django backend;
 * otherwise to the in-memory mock (tests, design review). Both return the domain types in `./types`.
 */
import { LIVE } from './live';
import { mockApi } from './mock/api';
import { remoteApi } from './remote';

// Compile-time check that the HTTP implementation matches the mock one call for call.
const remoteMatches: typeof mockApi = remoteApi;

export const api: typeof mockApi = LIVE ? remoteMatches : mockApi;
export { remote, remoteApi } from './remote';

export { LIVE } from './live';
export { ApiError, faError } from './errors';
export { effectiveCoachStatus, resetMockDb } from './mock/api';
export { getVersion, subscribe } from './store';
export type { NewAthlete, NewCoach } from './types';
