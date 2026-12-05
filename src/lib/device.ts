// The ONLY thing Kelela keeps on her device: one random key under a neutral,
// calendar-looking name. No GBV data, no name, no history.
// (In the future phone app this moves to the OS keychain / secure storage.)
const KEY = "chereka.calendar.device";

export function getDeviceKey(): string | null {
  try { return window.localStorage.getItem(KEY); } catch { return null; }
}
export function setDeviceKey(k: string) {
  try { window.localStorage.setItem(KEY, k); } catch { /* private mode: works for this visit only */ }
}
export function clearDeviceKey() {
  try { window.localStorage.removeItem(KEY); } catch { /* ignore */ }
}
