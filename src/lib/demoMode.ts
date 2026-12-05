// Demo helpers (demo survivor profile, clickable demo accounts, /demo guide, phone-frame caption).
// On in development; in production only when NEXT_PUBLIC_DEMO_MODE=true (set it on Render, then redeploy).
// Turn it OFF for any real pilot.
export const DEMO_MODE = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_DEMO_MODE === "true";
