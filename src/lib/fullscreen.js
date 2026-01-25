export const FS_KEY = "rld_fullscreen_enabled_v1";

export function getPref() {
  try {
    return localStorage.getItem(FS_KEY) === "1";
  } catch {
    return false;
  }
}

export function setPref(v) {
  try {
    localStorage.setItem(FS_KEY, v ? "1" : "0");
  } catch {}
}

export function isFullscreen() {
  return !!document.fullscreenElement;
}

export async function enterFullscreen() {
  const el = document.documentElement;
  if (el?.requestFullscreen) await el.requestFullscreen();
}

export async function exitFullscreen() {
  if (document.exitFullscreen) await document.exitFullscreen();
}