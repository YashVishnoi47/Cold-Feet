import { choices, defaults as settings } from "./settings";
import { variants } from "./constants";

export function preferences() {
  const defaults = { best: 0, variant: 0, music: true, sfx: true, settings:{...settings} };
  try {
    const saved = JSON.parse(window.localStorage.getItem("frost-dash"));
    if (saved) {
      for(const [key,options] of Object.entries(choices)){
        const n=saved.settings?.[key];
        if(Number.isInteger(n)&&options[n]) defaults.settings[key]=n;
      }
      if (Number.isSafeInteger(saved.best) && saved.best > 0) defaults.best = saved.best;
      if (Number.isInteger(saved.variant) && variants[saved.variant]) defaults.variant = saved.variant;
      for (const key of ["music", "sfx"]) if (typeof saved[key] === "boolean") defaults[key] = saved[key];
    }
  } catch {}
  return defaults;
}

export function save({ best, variant, music, sfx, settings }) {
  try {
    window.localStorage.setItem("frost-dash", JSON.stringify({ best, variant, music, sfx, settings }));
  } catch {}
}
