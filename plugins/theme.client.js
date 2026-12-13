import {THEMES, THEME_STORAGE_KEY} from '~/composables/useTheme';
import {LOGO_G_PATH, LOGO_G_TRANSFORM, LOGO_SPARK_PATH, LOGO_GLOW} from '~/utils/logo';

/**
 * The favicon for a theme: the G logo on a dark tile, glow and spark in the theme's accents.
 */
const faviconFor = (theme) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${theme.accent}" stop-opacity="0.7"/><stop offset="1" stop-color="${theme.accent}" stop-opacity="0"/></radialGradient></defs><rect width="64" height="64" rx="14" fill="${theme.deep}"/><circle cx="${LOGO_GLOW.cx}" cy="${LOGO_GLOW.cy}" r="${LOGO_GLOW.r}" fill="url(#g)"/><path d="${LOGO_G_PATH}" transform="${LOGO_G_TRANSFORM}" fill="${theme.ink}"/><path d="${LOGO_SPARK_PATH}" fill="${theme.accentLight}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

/**
 * Restores the visitor's saved theme and keeps everything outside the WebGL canvas in step with
 * the active (or previewed) theme: CSS colour variables, the body theme class, the browser's
 * theme-color and the favicon.
 */
export default defineNuxtPlugin(() => {
  const {themeId, active} = useTheme();

  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved && THEMES.some((t) => t.id === saved)) {
      themeId.value = saved;
    }
  } catch { /* storage unavailable */ }

  watch(active, (theme, previous) => {
    const root = document.documentElement;
    const vars = {
      '--accent': theme.accent,
      '--accent-light': theme.accentLight,
      '--muted': theme.muted,
      '--panel': theme.panel,
      '--ink': theme.ink,
      '--bg-deep': theme.deep,
    };
    for (const [name, value] of Object.entries(vars)) {
      root.style.setProperty(name, value);
    }
    if (previous) {
      document.body.classList.remove(`theme-${previous.id}`);
    }
    document.body.classList.add(`theme-${theme.id}`);

    // Browser UI colour (mobile address bar) and favicon follow the theme too
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.accent);
    document.querySelector('link[rel="icon"]')?.setAttribute('href', theme.id === 'deepsea' ? '/favicon.svg' : faviconFor(theme));
  }, {immediate: true});
});
