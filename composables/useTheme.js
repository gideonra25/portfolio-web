/**
 * Site themes (the wand easter egg on the home page).
 *
 * Each theme recolours the WebGL background with a gradient map (shadow → mid → high, applied by
 * brightness, so the wave shapes stay the same), sets the CSS accent colours, and may add an overlay:
 *  - shader.mix:      0 = keep the original colours (Deep Sea), 1 = fully use the theme's gradient map
 *  - shader.speed:    multiplier on the background's flow speed
 *  - shader.scanline: CRT scanlines (Terminal)
 *  - shader.grid:     technical-drawing grid lines (Blueprint)
 *  - shader.aurora:   light curtains, vertical rays and twinkling stars over a night sky (Aurora)
 *  - shader.sunset:   graded evening sky, half-set sun and its reflection on the waves, lit clouds (Sunset)
 *  - particles:       'maple' | 'petal' | null, falling ornaments drawn over the page
 *  - muted / panel / ink / deep: secondary text, light code panel, logo + wand ink, darkest background
 */
export const THEMES = [
  {
    id: 'deepsea', name: 'Deep Sea', accent: '#12A9B2', accentLight: '#BBDEDC',
    muted: '#AFBFD6', panel: '#E6ECF3', ink: '#F2F2F2', deep: '#050016',
    orb: ['#0A1622', '#12B0A6', '#BBDEDC'],
    shader: {mix: 0, shadow: [0.02, 0.06, 0.09], mid: [0.10, 0.45, 0.55], high: [0.70, 0.92, 1.0], speed: 1, scanline: 0, grid: 0, aurora: 0, sunset: 0},
    particles: null,
  },
  {
    id: 'aurora', name: 'Aurora', accent: '#C77DFF', accentLight: '#7DFFCF',
    muted: '#B7B0E0', panel: '#EEEAFB', ink: '#F4F0FF', deep: '#02040D',
    orb: ['#05081C', '#1FC98C', '#E59BFF'],
    // a night-sky sphere with the green aurora glowing up from its lower half and a soft violet glint,
    // shaded like the other orbs
    orbBackground: 'radial-gradient(circle at 30% 26%, rgba(199, 125, 255, 0.85) 0%, rgba(199, 125, 255, 0) 26%), '
      + 'radial-gradient(ellipse 95% 60% at 50% 100%, #3CF5A6 0%, rgba(31, 201, 140, 0.75) 40%, rgba(31, 201, 140, 0) 78%), '
      + 'radial-gradient(circle at 45% 35%, #1C2A6E 0%, #0B1033 55%, #04061A 100%)',
    shader: {mix: 1, shadow: [0.005, 0.01, 0.04], mid: [0.03, 0.10, 0.20], high: [0.20, 0.42, 0.55], speed: 0.6, scanline: 0, grid: 0, aurora: 1, sunset: 0},
    particles: null,
  },
  {
    id: 'senja', name: 'Sunset', accent: '#FF7A59', accentLight: '#FFC46B',
    muted: '#E3B5B8', panel: '#FBEDE7', ink: '#FFF4EC', deep: '#14061A',
    orb: ['#1A0A1C', '#C8405A', '#FFB870'],
    // an evening-sky sphere: indigo above, magenta and orange towards a sun glowing low at the bottom
    orbBackground: 'radial-gradient(circle at 50% 86%, #FFE3A3 0%, #FFB45C 14%, rgba(255, 140, 70, 0) 38%), '
      + 'linear-gradient(to bottom, #241040 0%, #7A2A6A 38%, #E0505A 66%, #FF9A4A 88%, #FFC46B 100%)',
    shader: {mix: 1, shadow: [0.08, 0.03, 0.10], mid: [0.75, 0.25, 0.35], high: [1.0, 0.74, 0.42], speed: 0.5, scanline: 0, grid: 0, aurora: 0, sunset: 1},
    particles: null,
  },
  {
    id: 'terminal', name: 'Terminal', accent: '#3DDC84', accentLight: '#A8FFB8',
    muted: '#93C9A0', panel: '#E3F2E6', ink: '#DCFFE3', deep: '#010702',
    orb: ['#010A03', '#14803A', '#8CFF9E'],
    shader: {mix: 1, shadow: [0.0, 0.02, 0.0], mid: [0.05, 0.42, 0.15], high: [0.55, 1.0, 0.58], speed: 1, scanline: 1, grid: 0, aurora: 0, sunset: 0},
    particles: null,
  },
  {
    id: 'blueprint', name: 'Blueprint', accent: '#7FB4FF', accentLight: '#E2EEFF',
    muted: '#ABC5EA', panel: '#E3EDFA', ink: '#F0F6FF', deep: '#030C22',
    orb: ['#071E4A', '#1F5BB5', '#DCEBFF'],
    shader: {mix: 1, shadow: [0.03, 0.12, 0.30], mid: [0.10, 0.35, 0.70], high: [0.82, 0.91, 1.0], speed: 0.5, scanline: 0, grid: 1, aurora: 0, sunset: 0},
    particles: null,
  },
  {
    id: 'gugur', name: 'Autumn', accent: '#E8743B', accentLight: '#FFD08A',
    muted: '#D9B59C', panel: '#F6EADF', ink: '#FFF4E8', deep: '#140502',
    orb: ['#1C0805', '#B8361A', '#FFB45C'],
    shader: {mix: 1, shadow: [0.10, 0.03, 0.02], mid: [0.70, 0.20, 0.08], high: [1.0, 0.72, 0.32], speed: 0.6, scanline: 0, grid: 0, aurora: 0, sunset: 0},
    particles: 'maple',
  },
  {
    id: 'sakura', name: 'Sakura', accent: '#FF7FA8', accentLight: '#FFD9E4',
    muted: '#DDB5C3', panel: '#F8E9EF', ink: '#FFF1F5', deep: '#12040A',
    orb: ['#1C0812', '#C2385E', '#FFC9D8'],
    shader: {mix: 1, shadow: [0.10, 0.03, 0.07], mid: [0.75, 0.24, 0.40], high: [1.0, 0.82, 0.88], speed: 0.7, scanline: 0, grid: 0, aurora: 0, sunset: 0},
    particles: 'petal',
  },
];

export const THEME_STORAGE_KEY = 'gr-theme';

export const useTheme = () => {
  const themeId = useState('siteTheme', () => 'deepsea');
  const previewId = useState('siteThemePreview', () => null);
  const active = computed(() => THEMES.find((t) => t.id === (previewId.value ?? themeId.value)) ?? THEMES[0]);

  const setTheme = (id) => {
    themeId.value = id;
    previewId.value = null;
    if (import.meta.client) {
      try { localStorage.setItem(THEME_STORAGE_KEY, id); } catch { /* storage unavailable: keep it for this visit */ }
    }
  };
  const preview = (id) => { previewId.value = id; };

  return {themes: THEMES, themeId, previewId, active, setTheme, preview};
};
