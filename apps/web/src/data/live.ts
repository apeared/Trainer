/**
 * Live mode: the app talks to the Django API at `VITE_API_URL`. Without it (tests, design review)
 * every screen runs on the built-in mock data, exactly like the prototypes.
 */
export const LIVE = Boolean(import.meta.env.VITE_API_URL);
