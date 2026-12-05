/**
 * Leave instantly without a trace in back-history.
 * location.replace() swaps the current history entry, so "Back" won't return here.
 * All app state lives only in React memory, so it is gone too.
 */
export function quickExit(): void {
  try {
    document.title = "Weather";
    document.body.innerHTML = "";
  } catch {
    /* ignore */
  }
  window.location.replace("https://www.google.com/search?q=weather+addis+ababa");
}
