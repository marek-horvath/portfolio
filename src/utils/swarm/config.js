export const swarmConfig = {
  enabled: true,
  duration: 4200,
  cursorCount: 10,
  mobileCursorCount: 4,
  firstVisitOnly: true,
  sessionKey: "portfolio-swarm-intro-v1"
};

export function shouldPlaySwarm(config = swarmConfig) {
  if (typeof window === "undefined" || !config.enabled) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const mode = new URLSearchParams(window.location.search).get("swarm");
  if (mode === "off" || window.scrollY > 40) return false;
  if (mode === "replay" || !config.firstVisitOnly) return true;
  try { return !window.sessionStorage.getItem(config.sessionKey); }
  catch { return true; }
}
