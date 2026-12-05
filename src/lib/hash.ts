/**
 * The part of the address after "#", as a tiny store, so a guide section and the item open in it
 * can be linked to and survive a refresh: "#pins:fan4" opens the Pins tab on the fan header.
 */
const listeners = new Set<() => void>();

export function subscribeHash(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("hashchange", cb);
  return () => { listeners.delete(cb); window.removeEventListener("hashchange", cb); };
}

export const readHash = () => decodeURIComponent(window.location.hash.slice(1));

/** Changes the address without adding a history step for every click, and without jumping the page. */
export function setHash(value: string) {
  history.replaceState(history.state, "", `${window.location.pathname}${window.location.search}#${value}`);
  listeners.forEach((l) => l());
}
