export default `

      precision highp float;
      varying vec2 fragmentCoordinates;
      uniform vec2 iResolution;
      uniform float iTime;
      uniform vec2 iMouse;
      uniform float iZoomOffset;
      uniform float iInitialXOffset;
      uniform float iPortfolioScrollPercentage;

      // Per-page scene parameters (animated by GSAP on route change)
      uniform float uAmplitude;      // strength of the moving wave on the surface
      uniform float uMouseStrength;  // how strongly the camera follows the cursor
      uniform float uRipple;         // ripple strength, 1 on project change then fades to 0
      uniform float uRippleTime;     // seconds since the ripple started
      uniform float uSwell;          // large slow wave rolling diagonally across the surface (home)
      uniform float uFlow;           // turns the surface waves into a sideways current (projects)
      uniform vec3 uAccent;          // accent colour (home: breathing target, projects: per-project colour)
      uniform float uAccentMix;      // fixed share of the accent in the highlights
      uniform float uColorDrift;     // how much the highlights breathe between base and accent over time
      uniform float uMouseGlow;      // soft accent-coloured light that follows the cursor
      uniform vec2 uLocalMouse;      // cursor position relative to the canvas itself (0..1, top-left origin)
      uniform float uMorph;          // about: 0 = free-flowing surface, 1 = the same surface folded into a repeating cell pattern
      uniform float uMorphContact;   // contact: same idea, but the surface folds into long diagonal ridges
      uniform vec2 uRippleCenter;    // where the ripple starts, in -1..1 canvas coordinates

      // Site theme (wand easter egg): gradient map by brightness plus optional overlays
      uniform float uThemeMix;       // 0 = original colours, 1 = fully mapped to the theme
      uniform vec3 uThemeShadow;
      uniform vec3 uThemeMid;
      uniform vec3 uThemeHigh;
      uniform float uScanline;       // terminal: CRT scanlines
      uniform float uGrid;           // blueprint: technical-drawing grid
      uniform float uAurora;         // aurora: light curtains with vertical rays and twinkling stars
      uniform float uSunset;         // sunset: graded sky, half-set sun, its glittering reflection on the waves, lit clouds

      // Configuration
      #define NOISE_STRENGTH 0.08
      #define SPECULAR_STRENGTH 0.17
      #define ANIMATION_SPEED 0.6
      #define DEPTH 60.
      #define SEGMENT_QUALITY 1.2

      // Shape Definition
      float blob(vec3 q) {
          float f = DEPTH;
          // Surface ripples; uFlow tilts their phase along x so they travel sideways like a current
          float waves = cos(q.z * 5. + q.x * uFlow * 1.2 + iTime * ANIMATION_SPEED * (1.0 + uFlow * 0.5)) * cos(q.x) * sin(q.y) * (.6 * uAmplitude);
          // Swell: one long, slow wave rolling diagonally through the whole shape
          float swell = sin(q.x * 0.9 + q.z * 1.7 - iTime * 0.9) * cos(q.y * 0.6 + iTime * 0.3) * 0.35 * uSwell;
          // Order (about): the free waves calm down and the same surface folds into a regular,
          // repeating cell pattern, like a system settling into a structure
          float cells = cos(q.x * 2.0) * cos(q.y * 3.0) * cos(q.z * 3.0 + iTime * 0.2) * 1.2;
          // Contact: the same surface folds into long diagonal ridges that slowly travel, like lines reaching out
          float ridges = cos(q.x * 1.6 + q.y * 2.6 - iTime * 0.25) * cos(q.z * 2.4) * 1.2;
          float order = clamp(uMorph + uMorphContact, 0.0, 1.0);
          waves *= 1.0 - order * 0.75;
          swell *= 1.0 - order;
          f *= (cos(q.z * 1.1)) * (atan(q.x) + 0.2) * (cos(q.y * cos(q.z * 2.)) + 1.0) + waves + swell + cells * uMorph + ridges * uMorphContact;
          return f;
      }

      // Aurora curtain: a wavy lower edge that is sharp and bright, fading upwards, made of shimmering vertical rays.
      // Returns brightness; d (height above the edge) is written out for colouring.
      float auroraCurtain(vec2 uv, float aspect, float base, float seed, float t, out float d) {
          float x = uv.x * aspect;
          float edge = base
              + 0.12 * sin(x * 1.1 + t * 0.25 + seed)
              + 0.06 * sin(x * 2.7 - t * 0.40 + seed * 2.0)
              + 0.025 * sin(x * 6.3 + t * 0.90 + seed * 3.0)
              - 0.04 * x;
          d = uv.y - edge;
          float curtain = d > 0.0 ? exp(-d * 3.2) : exp(d * 30.0);
          // fine, irregular rays: several frequencies, each bent by a slow wobble, kept subtle
          float rays = 0.5 + 0.5 * sin(x * 150.0 + 4.0 * sin(x * 11.0 + t * 0.7) + seed * 10.0);
          rays *= 0.6 + 0.4 * sin(x * 61.0 - 3.0 * sin(x * 5.0 - t * 0.5) + seed * 4.0);
          rays *= 0.7 + 0.3 * sin(x * 23.0 - t * 0.3 + seed);
          rays = mix(1.0, rays, 0.55);
          float folds = 0.45 + 0.55 * pow(0.5 + 0.5 * sin(x * 2.2 + t * 0.15 + seed), 1.5);
          return curtain * rays * folds;
      }

      float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      // Gaussian Noise Effect
      float gaussian(float z, float u, float o) {
          return (1.0 / (o * sqrt(4.0 * 3.1415))) * exp(-(((z - u) * (z - u)) / (2.0 * (o * o))));
      }

      // Output
      void main(void) {

          gl_FragColor = vec4(0, 0, 0, 1.);

          // Mouse influence, scaled around the screen centre so strength 1.0 matches the original behaviour
          vec2 m = 0.5 + (iMouse - 0.5) * uMouseStrength;

          // Ripple: a ring expanding from just below the screen centre that bends the rays it passes over
          vec2 rc = fragmentCoordinates - uRippleCenter;
          rc.x *= iResolution.x / iResolution.y;
          float rd = length(rc);
          float ring = exp(-pow((rd - uRippleTime * 1.6) * 5.0, 2.0)) * uRipple;
          vec2 rippleDir = rd > 0.0001 ? rc / rd : vec2(0.0);
          vec2 rippleOffset = rippleDir * sin(rd * 18.0 - uRippleTime * 10.0) * ring * 0.035;

          vec2 p= -3. + 1.6 * (fragmentCoordinates + rippleOffset) + (iZoomOffset * 0.2);
          vec3 o= vec3(p.x + 14. - (iZoomOffset * 3.0) - (iInitialXOffset * 3.0) - ((1.0 - m.x) * 0.5) + ((iPortfolioScrollPercentage * 5.0) * iZoomOffset), p.y + 2.7 - (iZoomOffset * 0.3) - (m.y * 0.15), -0.35 + (iZoomOffset * 0.4));
          vec3 d= vec3(p.x * 8. + ((1.0 - m.x) * 0.5) - (iZoomOffset * 2.0), p.y + 0.5 + ((1.0 - m.y) * 0.25) - (iZoomOffset * 0.5), 0.8 + (iZoomOffset * 2.0))/140.;
          // About: the camera drifts to a new viewpoint of the same surface (like the projects zoom does)
          o += vec3(-1.0, 0.8, 0.6) * uMorph;
          d += vec3(2.0, 0.4, 2.5) * uMorph / 140.;
          // Contact: the camera drifts the other way, looking down along the ridges
          o += vec3(-1.0, -0.7, 0.4) * uMorphContact;
          d += vec3(2.0, -0.4, 2.2) * uMorphContact / 140.;
         
          
          vec4 c= vec4(0.);
          float t = 0.;
          for (int i = 0;i < 140; i++)
          {
              if (blob(o + d * t) < 20.)
              {
                  vec3 e = vec3(.1, .0, 2.1 - (iZoomOffset * 0.8));
                  vec3 n = vec3(.0);
                  n.x = blob(o + d * t) - blob(vec3(o + d * t + e.xyy)) - (iZoomOffset * 4.0);
                  n.y = blob(o + d * t) - blob(vec3(o + d * t + e.yxy)) - (iZoomOffset * 7.0);
                  n.z = blob(o + d * t) - blob(vec3(o + d * t + e.yyx)) + 1.0;
                  n = normalize(n);
                  c += max(dot(vec3(0.2 + (iZoomOffset * 1.0 + iInitialXOffset) + (iMouse.x * 0.1), 1.5, -1. - (iZoomOffset * 0.5)), n), .0) + min(dot(vec3(3.0  - (iZoomOffset * 2.0), 10.2 - (iZoomOffset * 3.0), -11. - (iZoomOffset * 3.0)), n), .1) * 0.1;
                  break;
              }
              t += SEGMENT_QUALITY;
          }

          // Base Color
          gl_FragColor += vec4(.16, .31, .38, 0.) * (0.8 + (iZoomOffset * 0.3));

          // Specular
          gl_FragColor += c * (SPECULAR_STRENGTH + (iZoomOffset * 0.1)) * vec4(.40, 0.6, 0.89 - (iZoomOffset * 0.01), 1);

          // Brightness
          gl_FragColor *= (t * (.04 + (iZoomOffset * 0.03)));

          // Colour grading: recolour the image by its brightness in the accent colour.
          // uAccentMix gives a fixed tint, uColorDrift lets the tint breathe in and out over time.
          float breathe = 0.5 + 0.5 * sin(iTime * 0.35);
          float lum = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
          vec3 tinted = min(lum, 1.1) * uAccent * 1.5;
          float tintAmount = clamp(uAccentMix * 0.6 + breathe * uColorDrift * 0.55, 0.0, 1.0);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, tinted, tintAmount);

          // Cursor light: a soft accent glow under the mouse
          vec2 screenUv = fragmentCoordinates * 0.5 + 0.5;
          vec2 mouseDelta = (screenUv - vec2(uLocalMouse.x, 1.0 - uLocalMouse.y)) * vec2(iResolution.x / iResolution.y, 1.0);
          gl_FragColor.rgb += uAccent * exp(-dot(mouseDelta, mouseDelta) * 9.0) * 0.12 * uMouseGlow;

          // Ripple highlight: the ring glows faintly in the accent colour as it passes
          gl_FragColor.rgb += ring * 0.06 * mix(vec3(.40, .6, .89), uAccent, uAccentMix);

          // Theme: map brightness onto the theme's shadow -> mid -> high colours
          if (uThemeMix > 0.001) {
              float themeLum = clamp(dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114)) * 1.15, 0.0, 1.0);
              vec3 mapped = themeLum < 0.45
                  ? mix(uThemeShadow, uThemeMid, themeLum / 0.45)
                  : mix(uThemeMid, uThemeHigh, (themeLum - 0.45) / 0.55);
              gl_FragColor.rgb = mix(gl_FragColor.rgb, mapped, uThemeMix);
          }
          // Aurora: two curtains of light over a night sky, green at the bright lower edge turning
          // teal then magenta as they fade upwards, plus a scatter of twinkling stars
          if (uAurora > 0.001) {
              vec2 skyUv = fragmentCoordinates * 0.5 + 0.5;
              float aspect = iResolution.x / iResolution.y;
              float d1, d2;
              float a1 = auroraCurtain(skyUv, aspect, 0.52, 0.0, iTime, d1);
              float a2 = auroraCurtain(skyUv, aspect, 0.70, 3.7, iTime * 0.8, d2);
              vec3 green = vec3(0.22, 1.0, 0.55);
              vec3 teal = vec3(0.15, 0.75, 0.85);
              vec3 magenta = vec3(0.85, 0.30, 0.95);
              vec3 c1 = mix(mix(green, teal, clamp(d1 * 5.0, 0.0, 1.0)), magenta, clamp(d1 * 2.6 - 0.2, 0.0, 1.0));
              vec3 c2 = mix(mix(teal, magenta, clamp(d2 * 3.5, 0.0, 1.0)), vec3(0.45, 0.35, 1.0), clamp(d2 * 2.0 - 0.3, 0.0, 1.0));
              vec3 aurora = c1 * a1 * 0.8 + c2 * a2 * 0.5;

              // stars: brighter where the sky is dark (off the curtains), twinkling
              float starSeed = hash(floor(gl_FragCoord.xy / 2.0));
              float twinkle = 0.4 + 0.6 * sin(iTime * 3.0 + starSeed * 60.0);
              float star = step(0.996, starSeed) * twinkle * smoothstep(0.25, 0.8, skyUv.y);
              float skyDark = 1.0 - clamp((a1 + a2) * 1.5, 0.0, 1.0);

              gl_FragColor.rgb += uAurora * (aurora + vec3(star * skyDark));
          }

          // Sunset: the same wave surface, lit by an evening sky. The surface keeps its shape and bands
          // (its brightness drives the colour), the sky gradient colours it from top to bottom, and a low sun
          // glows where the waves already catch the most light, glinting on the lit crests below it.
          if (uSunset > 0.001) {
              vec2 su = fragmentCoordinates * 0.5 + 0.5;
              float aspect = iResolution.x / iResolution.y;
              vec2 sp = vec2(su.x * aspect, su.y);
              float sceneLum = clamp(dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);

              // evening light by height: indigo at the top -> magenta -> orange -> gold low down
              float h = clamp(su.y, 0.0, 1.0);
              vec3 sky = mix(vec3(1.0, 0.74, 0.38), vec3(0.98, 0.44, 0.30), smoothstep(0.10, 0.32, h));
              sky = mix(sky, vec3(0.80, 0.24, 0.46), smoothstep(0.30, 0.55, h));
              sky = mix(sky, vec3(0.32, 0.11, 0.40), smoothstep(0.52, 0.80, h));
              sky = mix(sky, vec3(0.09, 0.04, 0.17), smoothstep(0.78, 1.0, h));

              // the wave surface lit by that sky: its own bands and shading stay, only the colour of the light changes
              vec3 sunsetCol = sky * (0.18 + 1.15 * sceneLum) + vec3(0.10, 0.03, 0.10) * (1.0 - sceneLum);

              // a low sun where the surface is already brightest, glowing through the translucent waves
              vec2 sunPos = vec2(0.74 * aspect, 0.40);
              float sunDist = length(sp - sunPos);
              // soft-edged, and the wave bands still show faintly across it, so it sits behind the surface
              float disc = 1.0 - smoothstep(0.06, 0.10, sunDist);
              float throughWaves = 0.45 + 0.4 * smoothstep(0.15, 0.6, sceneLum);
              sunsetCol = mix(sunsetCol, vec3(1.0, 0.88, 0.62), disc * throughWaves);
              sunsetCol += vec3(1.0, 0.55, 0.25) * exp(-sunDist * 4.5) * 0.5;

              // sun glints on the lit wave crests below it, following the surface's own bands
              float under = smoothstep(sunPos.y, sunPos.y - 0.35, su.y);
              float column = exp(-pow((sp.x - sunPos.x) / (0.08 + (sunPos.y - su.y) * 0.4), 2.0));
              float crest = smoothstep(0.35, 0.75, sceneLum);
              // smooth glitter: thin, short horizontal glints that shimmer (no blocky cells)
              float glint = pow(0.5 + 0.5 * sin(sp.x * 140.0 + sin(su.y * 90.0 + iTime * 1.5) * 3.0 + iTime * 2.0), 10.0);
              glint *= 0.5 + 0.5 * sin(su.y * 230.0 + iTime * 3.0);
              sunsetCol += vec3(1.0, 0.75, 0.45) * under * column * crest * (0.3 + 0.7 * glint) * 0.7;

              // thin clouds lit pink-orange from below, drifting slowly through the upper sky
              float cloudBand = smoothstep(0.45, 0.58, h) * (1.0 - smoothstep(0.72, 0.88, h));
              float wisp = pow(0.5 + 0.5 * sin(sp.x * 2.6 + sin(sp.x * 6.0 + iTime * 0.08) * 0.9 + su.y * 34.0 + iTime * 0.05), 8.0);
              sunsetCol = mix(sunsetCol, vec3(1.0, 0.62, 0.55), wisp * cloudBand * 0.22);

              // the first stars, high up in the darkest part of the sky
              float starSeed = hash(floor(gl_FragCoord.xy / 2.0));
              float star = step(0.997, starSeed) * smoothstep(0.82, 1.0, h) * (0.5 + 0.5 * sin(iTime * 2.0 + starSeed * 50.0));
              sunsetCol += vec3(star * 0.8);

              gl_FragColor.rgb = mix(gl_FragColor.rgb, sunsetCol, uSunset);
          }

          // Terminal: soft CRT scanlines
          gl_FragColor.rgb *= 1.0 - uScanline * 0.16 * step(0.5, fract(gl_FragCoord.y / 3.0));
          // Blueprint: fine grid every 32px with a stronger line every 4th
          vec2 cell = fract(gl_FragCoord.xy / 32.0);
          float minor = 1.0 - step(0.035, min(cell.x, cell.y));
          vec2 major = fract(gl_FragCoord.xy / 128.0);
          float majorLine = 1.0 - step(0.009, min(major.x, major.y));
          gl_FragColor.rgb += uGrid * vec3(0.75, 0.86, 1.0) * (minor * 0.05 + majorLine * 0.09);

          // Apply Noise
          vec2 ps = vec2(1.0) / iResolution.xy;
          vec2 uv = fragmentCoordinates * ps;
          float seed = dot(uv * vec2(1000.), vec2(12, 52));
          float noise = fract(sin(seed) * 43758.5453 + t);
          noise = gaussian(noise, float(0.0), float(0.5) * float(0.5));
          vec3 grain = vec3(noise) * (1.0 - gl_FragColor.rgb);
          gl_FragColor.rgb -= grain * NOISE_STRENGTH;

      }
`
