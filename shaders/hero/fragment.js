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
          vec2 rc = fragmentCoordinates - vec2(0.0, -0.1);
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
