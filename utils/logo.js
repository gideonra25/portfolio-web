/**
 * The Gideon Ramot logo: a bold G (Bricolage Grotesque ExtraBold, outlined) with a glow and a spark.
 * Shared by components/SiteLogo.vue and the theme favicon (plugins/theme.client.js); public/favicon.svg
 * and public/icon-*.svg hold the same shapes for static use.
 */
export const LOGO_G_PATH = 'M33.1 1.4L33.1 1.4Q25 1.4 18.5-2.3Q12-6 8.3-13.5Q4.5-20.9 4.5-32.2L4.5-32.2Q4.5-40.5 6.7-47Q8.8-53.5 13.1-58.1Q17.4-62.6 23.7-65Q29.9-67.4 38.1-67.4L38.1-67.4Q44.3-67.4 49.4-66Q54.4-64.6 58.1-62Q61.8-59.4 63.9-55.8Q65.9-52.2 66-47.7L66-47.7L50.8-43Q50.7-46.7 48.9-49.2Q47.1-51.7 44.1-53.1Q41.1-54.4 37.4-54.4L37.4-54.4Q32.2-54.4 28.7-52.1Q25.1-49.7 23.3-44.9Q21.4-40.1 21.4-32.9L21.4-32.9Q21.4-27.5 22.5-23.5Q23.5-19.4 25.6-16.7Q27.7-14 30.8-12.7Q33.8-11.3 38-11.3Q42.2-11.3 45.3-12.6Q48.3-13.9 50.1-16.6Q51.9-19.3 52-23.5L52-23.5L40.3-23.5L40.3-34.9L68-34.9L68 0L57 0L56.8-16.5L54.8-16.5Q53.1-10.7 50.4-6.7Q47.7-2.7 43.5-0.7Q39.3 1.4 33.1 1.4Z';
export const LOGO_G_TRANSFORM = 'translate(10.09 50.31) scale(0.4942)';
export const LOGO_SPARK_PATH = 'M45.69 9L47.69 16L54.69 18L47.69 20L45.69 27L43.69 20L36.69 18L43.69 16Z';
export const LOGO_GLOW = {cx: 45.69, cy: 18, r: 20};

/**
 * The favicon for a theme as a data URL: the G on a dark tile, glow and spark in the theme's accents.
 */
export const themeFavicon = (theme) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">`
    + `<defs><radialGradient id="g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${theme.accent}" stop-opacity="0.7"/><stop offset="1" stop-color="${theme.accent}" stop-opacity="0"/></radialGradient></defs>`
    + `<rect width="64" height="64" rx="14" fill="${theme.deep}"/>`
    + `<circle cx="${LOGO_GLOW.cx}" cy="${LOGO_GLOW.cy}" r="${LOGO_GLOW.r}" fill="url(#g)"/>`
    + `<path d="${LOGO_G_PATH}" transform="${LOGO_G_TRANSFORM}" fill="${theme.ink}"/>`
    + `<path d="${LOGO_SPARK_PATH}" fill="${theme.accentLight}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};
