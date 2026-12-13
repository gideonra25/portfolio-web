<template>

  <section id="hero-element" :class="heroClasses">

    <!-- Hello World -->
    <CodeLine v-if="route.path === '/about'" number="00" class="hello-world">
      <span class="code--purple">console</span>
      <span class="code--white">.</span>
      <span class="code--yellow">log</span>
      <span class="code--white">(</span>
      <span class="code--green">"hello world"</span>
      <span class="code--white">)</span>
      <span class="code--orange">;</span>
    </CodeLine>

    <!-- Import from Orlando -->
    <CodeLine v-if="route.path === '/about'" number="01" class="import-from-orlando">
      <span class="code--orange">const</span>
      <span class="code--yellow">&nbsp;expertise&nbsp;</span>
      <span class="code--white">= [...</span>
      <span class="code--purple">ui</span>
      <span class="code--white">, ...</span>
      <span class="code--purple">dev&nbsp;</span>
      <span class="code--white">]</span>
      <span class="code--orange">;</span>
    </CodeLine>

    <!-- Await Fetch Contact -->
    <CodeLine v-if="route.path === '/contact'" number="03" class="await-fetch-contact">
      <span class="code--orange">await</span>
      <span class="code--orange">&nbsp;$fetch</span>
      <span class="code--white">(</span>
      <span class="code--green">"/api/contact"</span>
      <span class="code--white">)</span>
      <span class="code--orange">;</span>
    </CodeLine>

    <!-- @Click Discovery Session -->
    <CodeLine v-if="route.path === '/contact'" number="03" class="click-discovery">
      <span class="code--orange">@click</span>
      <span class="code--white">(e) => { new</span>
      <span class="code--purple">&nbsp;CollaborationSession</span>
      <span class="code--white">(e)</span>
      <span class="code--orange">;</span>
    </CodeLine>

    <!-- Yellow to Orange Gradient Bar -->
    <div class="orange-bar" v-if="route.path === '/about' || route.path === '/contact'"/>

    <!-- JS Icon -->
    <Transition name="icon-pop">
      <img src="~/assets/images/hero-js-icon.svg" alt="JavaScript Icon" class="js-icon"
           v-if="route.path === '/about' || route.path === '/contact'">
    </Transition>

    <!-- Vue Icon -->
    <Transition name="icon-pop">
      <img src="~/assets/images/hero-vue-icon.svg" alt="Vue 3 Icon" class="vue-icon"
           v-if="route.path === '/about' || route.path === '/contact'">
    </Transition>

    <!-- WebGL Container -->
    <div id="hero-canvas__container" :class="heroClasses">

      <div class="hero-canvas__sidebar" :class="heroClasses">
        <CodeTag>WebGL</CodeTag>
        <div class="line-numbers">
          <span class="line-number__line" v-once v-for="i in 50"><span v-if="i < 10">0</span>{{ i }}</span>
        </div>
      </div>

      <!-- WebGL Canvas -->
      <canvas id="hero-canvas" :class="heroClasses" ref="canvas" :width="width" :height="height"/>

    </div>

  </section>
</template>

<script setup>

// Imports
import {useMouse, useWindowSize, useElementVisibility, useWindowFocus} from "@vueuse/core";
import {createShader, createProgram} from "~/shaders/shaderHelpers";
import fragment from "~/shaders/hero/fragment.js";
import vertex from "~/shaders/hero/vertex.js";
import {gsap} from "gsap";

// Non-reactive WebGL variables
let gl = null;
let program = null;
let positionBuffer = null;
const locations = {
  time: null,
  resolution: null,
  position: null,
  mouse: null,
  zoomOffset: null,
  initialXOffset: null,
};
let time = 0;
let phase = 0;
let then = Date.now();

/**
 * Per-page scene settings. On route change GSAP blends the current values
 * towards the new page's values, so the background morphs instead of jumping.
 *  - zoom:          camera position (0 = home close-up, 1 = wide portfolio view)
 *  - speed:         how fast the surface flows
 *  - amplitude:     how strong the moving wave is
 *  - mouseStrength: how strongly the camera follows the cursor
 *  - swell:         long slow wave rolling diagonally across the surface
 *  - flow:          turns the surface waves into a sideways current
 *  - accent:        accent colour [r, g, b] (on /portfolio it comes from PROJECT_ACCENTS)
 *  - accentMix:     fixed share of the accent in the highlights
 *  - colorDrift:    how much the highlights breathe towards the accent over time
 *  - mouseGlow:     soft accent light following the cursor
 *  - morph:         about: 0 = free-flowing surface, 1 = the same surface folded into a repeating cell pattern
 *  - morphContact:  contact: same idea, but the surface folds into long diagonal ridges
 */
const SCENES = {
  // Home: a living surface. A slow swell rolls through it, colour breathes teal <-> violet, light follows the visitor
  '/': {zoom: 0, speed: 1, amplitude: 1, mouseStrength: 1, swell: 1, flow: 0, accent: [0.62, 0.45, 1.0], accentMix: 0, colorDrift: 0.85, mouseGlow: 1, morph: 0, morphContact: 0},
  // Projects: waves flow sideways with the carousel; every project tints the scene with its own colour
  '/portfolio': {zoom: 1, speed: 0.7, amplitude: 1, mouseStrength: 0.6, swell: 0.3, flow: 1, accent: [0.40, 0.60, 0.89], accentMix: 0.75, colorDrift: 0, mouseGlow: 0.4, morph: 0, morphContact: 0},
  // About: the liquid slowly settles into an ordered lattice, from creativity to system architecture
  '/about': {zoom: 0, speed: 0.35, amplitude: 0.5, mouseStrength: 0.4, swell: 0.4, flow: 0, accent: [0.40, 0.6, 0.89], accentMix: 0, colorDrift: 0, mouseGlow: 0, morph: 1, morphContact: 0},
  // Contact: like about, the surface settles into order, but as long diagonal ridges reaching outwards (connection)
  '/contact': {zoom: 0, speed: 0.45, amplitude: 0.5, mouseStrength: 0.6, swell: 0.4, flow: 0, accent: [0.40, 0.6, 0.89], accentMix: 0, colorDrift: 0, mouseGlow: 0.5, morph: 0, morphContact: 1},
};

// One accent per project on /portfolio, cycled by project index.
// The first one matches the home page's own teal so Home -> Projects stays calm;
// neighbouring colours sit close on the colour wheel so each step is a gentle shift.
const PROJECT_ACCENTS = [
  [0.40, 0.60, 0.89], // home teal-blue (same as the default highlight)
  [0.25, 0.80, 0.95], // cyan
  [0.40, 0.55, 1.0],  // blue
  [0.62, 0.45, 1.0],  // violet
  [1.0, 0.45, 0.62],  // rose
  [1.0, 0.62, 0.35],  // amber
  [0.45, 0.95, 0.60], // mint
];
const heroProjectIndex = useState('heroProjectIndex', () => 0);
const getProjectAccent = () => [...PROJECT_ACCENTS[heroProjectIndex.value % PROJECT_ACCENTS.length]];

const getScene = (path) => {
  const scene = structuredClone(SCENES[path] ?? SCENES['/']);
  if (path === '/portfolio') {
    scene.accent = getProjectAccent();
  }
  return scene;
};

// Ripple shown when the selected project changes (strength fades 1 -> 0 while time runs)
const ripple = {strength: 0, time: 0, center: [0, -0.1]};
const heroRipple = useState('heroRipple', () => 0);
// Where the next ripple starts, in -1..1 canvas coordinates (the projects page uses the default, the wand its own spot)
const heroRippleCenter = useState('heroRippleCenter', () => [0, -0.1]);

// Site theme (wand easter egg): blended smoothly into the shader whenever the active or previewed theme changes
const {active: activeTheme} = useTheme();
const themeGl = structuredClone(activeTheme.value.shader);
watch(activeTheme, (theme) => {
  const {shadow, mid, high, ...values} = theme.shader;
  gsap.to(themeGl, {...values, duration: 1.4, ease: 'power2.inOut', overwrite: true});
  for (const [key, target] of [['shadow', shadow], ['mid', mid], ['high', high]]) {
    gsap.to(themeGl[key], {endArray: target, duration: 1.4, ease: 'power2.inOut', overwrite: true});
  }
});

// Reactive WebGL variables
const {width, height} = useWindowSize();
const {x, y} = useMouse();
let outputX = ref(x.value);
let outputY = ref(y.value);
let initialXOffset = ref(1);
const portfolioScrollPercentage = useState('portfolioScrollPercentage', () => 0);

const focused = useWindowFocus();
const canvas = ref(null);
const localMouse = {x: 0.5, y: 0.5};
const canvasIsVisible = useElementVisibility(canvas);

let enableRendering = computed(() => {
  if (focused.value === false) {
    return false;
  }
  if (route.path === '/' || route.path === '/portfolio') {
    return true;
  }
  // About and Contact show the canvas as a framed panel, so keep animating while it's visible
  return canvasIsVisible.value === true;
});

/**
 * Does the initial work to set up the WebGL context and shaders
 */
const initWebGLComponent = () => {

  // Set up the canvas and WebGL context
  const canvas = document.getElementById('hero-canvas');
  gl = canvas.getContext('webgl');
  if (!gl) {
    return;
  }

  // Create the shaders
  const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertex);
  const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragment);

  // Create a shader program object to store combined shader program
  program = createProgram(gl, vertexShader, fragmentShader);

  // Prepare the position attribute and buffer
  locations.position = gl.getAttribLocation(program, "position");
  positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  const vertices = new Float32Array([-1.0, -1.0, 1.0, -1.0, -1.0, 1.0, 1.0, -1.0, 1.0, 1.0, -1.0, 1.0]);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

  // Get the location of the time uniform
  locations.time = gl.getUniformLocation(program, "iTime");

  // Get the location of the resolution uniform
  locations.resolution = gl.getUniformLocation(program, "iResolution");

  // Get the location of the mouse uniform
  locations.mouse = gl.getUniformLocation(program, "iMouse");

  // Get the location of the zoom offset uniform
  locations.zoomOffset = gl.getUniformLocation(program, "iZoomOffset");

  // Get the location of the initial X offset uniform
  locations.initialXOffset = gl.getUniformLocation(program, "iInitialXOffset");

  // Get the location of the portfolio scroll percentage uniform
  locations.portfolioScrollPercentage = gl.getUniformLocation(program, "iPortfolioScrollPercentage");

  // Per-page scene and ripple uniforms
  locations.amplitude = gl.getUniformLocation(program, "uAmplitude");
  locations.mouseStrength = gl.getUniformLocation(program, "uMouseStrength");
  locations.ripple = gl.getUniformLocation(program, "uRipple");
  locations.rippleTime = gl.getUniformLocation(program, "uRippleTime");
  locations.swell = gl.getUniformLocation(program, "uSwell");
  locations.flow = gl.getUniformLocation(program, "uFlow");
  locations.accent = gl.getUniformLocation(program, "uAccent");
  locations.accentMix = gl.getUniformLocation(program, "uAccentMix");
  locations.colorDrift = gl.getUniformLocation(program, "uColorDrift");
  locations.mouseGlow = gl.getUniformLocation(program, "uMouseGlow");
  locations.morph = gl.getUniformLocation(program, "uMorph");
  locations.morphContact = gl.getUniformLocation(program, "uMorphContact");
  locations.rippleCenter = gl.getUniformLocation(program, "uRippleCenter");
  locations.themeMix = gl.getUniformLocation(program, "uThemeMix");
  locations.themeShadow = gl.getUniformLocation(program, "uThemeShadow");
  locations.themeMid = gl.getUniformLocation(program, "uThemeMid");
  locations.themeHigh = gl.getUniformLocation(program, "uThemeHigh");
  locations.scanline = gl.getUniformLocation(program, "uScanline");
  locations.grid = gl.getUniformLocation(program, "uGrid");
  locations.aurora = gl.getUniformLocation(program, "uAurora");
  locations.sunset = gl.getUniformLocation(program, "uSunset");
  locations.localMouse = gl.getUniformLocation(program, "uLocalMouse");

}

/**
 * Updates the WebGL component on every "frame" of the animation.
 */
const renderWebGLComponent = () => {

  if (enableRendering.value === false && time !== 0) {
    requestAnimationFrame(renderWebGLComponent);
    return;
  }

  // Check the frame rate
  let now = Date.now();
  let delta = now - then;

  // Only render if at least 16.67ms (60fps max) has passed
  if (delta > (1000 / 60)) {

    // Set the view port
    gl.viewport(0, 0, width.value, height.value);

    // Clear the canvas
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    // Enable the depth test
    gl.enable(gl.DEPTH_TEST);

    // Use the program
    gl.useProgram(program);

    // Handle the position buffer update
    gl.enableVertexAttribArray(locations.position);
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.vertexAttribPointer(locations.position, 2, gl.FLOAT, false, 0, 0);

    // Pass the time uniform. Phase advances by the scene speed, so speed changes stay smooth
    time++;
    phase += 0.01 * scene.speed * themeGl.speed;
    gl.uniform1f(locations.time, phase);

    // Pass the resolution uniform
    gl.uniform2f(locations.resolution, width.value, height.value);

    // Pass the mouse uniform
    outputX.value += (x.value - outputX.value) * 0.1;
    outputY.value += (y.value - outputY.value) * 0.1;
    gl.uniform2f(locations.mouse, (1 / width.value) * outputX.value, (1 / height.value) * outputY.value);

    // Pass the zoom offset uniform
    gl.uniform1f(locations.zoomOffset, scene.zoom);

    // Pass the per-page scene and ripple uniforms
    gl.uniform1f(locations.amplitude, scene.amplitude);
    gl.uniform1f(locations.mouseStrength, scene.mouseStrength);
    gl.uniform1f(locations.ripple, ripple.strength);
    gl.uniform1f(locations.rippleTime, ripple.time);
    gl.uniform1f(locations.swell, scene.swell);
    gl.uniform1f(locations.flow, scene.flow);
    gl.uniform3f(locations.accent, scene.accent[0], scene.accent[1], scene.accent[2]);
    gl.uniform1f(locations.accentMix, scene.accentMix);
    gl.uniform1f(locations.colorDrift, scene.colorDrift);
    gl.uniform1f(locations.mouseGlow, scene.mouseGlow);
    gl.uniform1f(locations.morph, scene.morph);
    gl.uniform1f(locations.morphContact, scene.morphContact);
    gl.uniform2f(locations.rippleCenter, ripple.center[0], ripple.center[1]);

    // Theme
    gl.uniform1f(locations.themeMix, themeGl.mix);
    gl.uniform3f(locations.themeShadow, themeGl.shadow[0], themeGl.shadow[1], themeGl.shadow[2]);
    gl.uniform3f(locations.themeMid, themeGl.mid[0], themeGl.mid[1], themeGl.mid[2]);
    gl.uniform3f(locations.themeHigh, themeGl.high[0], themeGl.high[1], themeGl.high[2]);
    gl.uniform1f(locations.scanline, themeGl.scanline);
    gl.uniform1f(locations.grid, themeGl.grid);
    gl.uniform1f(locations.aurora, themeGl.aurora);
    gl.uniform1f(locations.sunset, themeGl.sunset);

    // Cursor relative to the canvas, which is moved and scaled by CSS on about/contact
    const rect = canvas.value.getBoundingClientRect();
    localMouse.x += ((x.value - rect.left) / rect.width - localMouse.x) * 0.1;
    localMouse.y += ((y.value - window.scrollY - rect.top) / rect.height - localMouse.y) * 0.1;
    gl.uniform2f(locations.localMouse, localMouse.x, localMouse.y);

    // Pass the initial X offset uniform
    gl.uniform1f(locations.initialXOffset, initialXOffset.value);

    // Pass the portfolio scroll percentage uniform
    gl.uniform1f(locations.portfolioScrollPercentage, portfolioScrollPercentage.value);

    // Draw the vertices
    gl.drawArrays(gl.TRIANGLES, 0, 6);

  }

  // Update delta for last frame rate check
  then = Date.now() - (then % (1000 / 60))


  // All done
  requestAnimationFrame(renderWebGLComponent);
}

/**
 * Initialize the WebGL background
 */
onMounted(() => {
  initWebGLComponent();
  requestAnimationFrame(renderWebGLComponent);
  gsap.to(initialXOffset, {
    duration: 7,
    value: 0,
    ease: "power3.out"
  });
});

/**
 * Animate the vertical offset based on the current route.
 * Only the index gets the full hero animation, other routes get the subdued background.
 * @type {*}
 */
const route = useRoute();
const scene = {...getScene(route.path)};watch(() => route.path, (newPath) => {
  const {accent, ...target} = getScene(newPath);
  const ease = newPath === '/portfolio' ? "power1.out" : "power1.inOut";
  gsap.killTweensOf(scene);
  gsap.to(scene, {...target, duration: 5, ease});
  // The accent array is tweened in place so the render loop keeps reading the same array
  gsap.to(scene.accent, {endArray: accent, duration: 3, ease, overwrite: true});
});

/**
 * Send a ripple across the surface whenever the selected project changes
 */
watch(heroRipple, () => {
  gsap.killTweensOf(ripple);
  ripple.center = [...heroRippleCenter.value];
  ripple.time = 0;
  ripple.strength = 1;
  gsap.to(ripple, {time: 2.5, duration: 2.5, ease: "none"});
  gsap.to(ripple, {strength: 0, duration: 2.5, ease: "power2.in"});
});

/**
 * On the projects page, shift the accent colour to the newly selected project's colour
 */
watch(heroProjectIndex, () => {
  if (route.path !== '/portfolio') {
    return;
  }
  gsap.to(scene.accent, {endArray: getProjectAccent(), duration: 1.6, ease: "power2.out", overwrite: true});
});

/**
 * Determine the CSS classes to apply to the element
 */
const heroClasses = computed(() => {
  return {
    'hero--about': route.path === '/about',
    'hero--contact': route.path === '/contact',
    'hero--portfolio-single': route.path.startsWith('/portfolio/'),
  }
});

</script>

<style lang="scss" scoped>

body.fixed-webgl {
  #hero-element {
    position: fixed;
    bottom: unset;
  }
}

#hero-element {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  transition: transform 2s cubic-bezier(0.65, 0, 0.15, 1);

  &.hero--about {
    transition-delay: 0.8s;
    transform: translateX(60vw);

    @media screen and (max-width: 1200px) {
      transform: translateX(70vw);
    }

    @media screen and (max-width: 768px) {
      transition-delay: 0s;
      transform: translateX(120vw);
    }
  }

  &.hero--contact {
    transition-delay: 0.8s;
    transform: translateX(-50vw);

    @media screen and (max-width: 1200px) {
      transform: translateX(-65vw);
    }

    @media screen and (max-width: 768px) {
      transition-delay: 0s;
      transform: translateX(-120vw);
    }
  }
}

#hero-canvas__container {
  position: relative;
  width: 100%;
  height: 100%;
  transition: all 1.8s cubic-bezier(0.7, 0, 0, 1);
  border-radius: 0;
  box-shadow: transparent 0 0px 20px -10px, transparent 0px 13px 156px -10px;
  object-fit: cover;
  z-index: -1;
  clip-path: polygon(-10% -10%, 110% -10%, 110% 110%, -10% 110%);
  background-color: #030205;

  &.hero--about {
    transform: scale(0.8) perspective(400px) rotateX(2deg);
    backface-visibility: hidden;
    border-radius: 10px;
    overflow: hidden;
    box-shadow: rgb(50 50 93 / 20%) 0 40px 20px -20px, var(--accent, #12b2ad) -80px 13px 156px -120px;
    transition: all 2.5s cubic-bezier(0.5, 0, 0, 1);
    clip-path: polygon(-10% -10%, 110% -10%, 110% 110%, -10% 110%);

    @media screen and (max-width: 1200px) {
      box-shadow: none;
    }

    @media screen and (max-width: 768px){
      transform: scale(0.9);
    }

  }

  &.hero--contact {
    transform: scale(0.8) perspective(400px) rotateX(2deg);
    backface-visibility: hidden;
    border-radius: 10px;
    overflow: hidden;
    box-shadow: rgb(50 50 93 / 20%) 0 40px 20px -20px, var(--accent, #12b2ad) -80px 13px 156px -120px;
    transition: transform 1.5s cubic-bezier(0.85, 0, 0.15, 1);
    clip-path: polygon(-10% -10%, 110% -10%, 110% 110%, -10% 110%);

    @media screen and (max-width: 1200px) {
      box-shadow: none;
    }

    @media screen and (max-width: 768px){
      transform: scale(0.9);
    }

  }

  &.hero--portfolio-single {
    clip-path: polygon(0 0, 100% 0, 100% 50%, 0 65%);

    @media screen and (max-width: 992px) {
      clip-path: polygon(0 0, 100% 0, 100% 35%, 0 52%);
    }
  }
}

#hero-canvas {
  position: relative;
  width: 100%;
  height: 100%;
}

.hero-canvas__sidebar {
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  width: 220px;
  background-color: var(--panel, #E6ECF3);
  height: 100%;
  z-index: 2;
  transition: transform 2s cubic-bezier(0.65, 0, 0.15, 1);
  transform: translateX(-100%);
  padding: 20px;

  &.hero--about, &.hero--contact {
    transition: transform 1s cubic-bezier(0.65, 0, 0.15, 1);
    transform: translateX(0);

    @media screen and (max-width: 1200px) {
      transform: translateX(-170px);
    }
  }
}

.line-numbers {
  position: absolute;
  top: 20px;
  right: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 15px;
  opacity: 0.8;
}

.hello-world {
  position: absolute;
  top: 200px;
  left: 120px;

  @media screen and (max-width: 1200px) {
    display: none;
  }
}

.import-from-orlando {
  position: absolute;
  top: 260px;
  left: 40px;

  @media screen and (max-width: 1200px) {
    display: none;
  }
}

.await-fetch-contact {
  position: absolute;
  bottom: 260px;
  right: 280px;

  @media screen and (max-width: 1200px) {
    display: none;
  }
}

.click-discovery {
  position: absolute;
  bottom: 200px;
  right: 80px;

  @media screen and (max-width: 1200px) {
    display: none;
  }
}

.orange-bar {
  position: absolute;
  bottom: 7.8%;
  left: 25%;
  width: 20%;
  height: 8px;
  background: linear-gradient(to right, #F6F606, #F36C35);
  z-index: 1;
  border-radius: 1px;
  box-shadow: rgba(99, 99, 99, 0.1) 0 2px 8px 0;
  transform: scaleX(0);
  transform-origin: center right;
  animation: orangeBarIn 1s cubic-bezier(0.65, 0, 0.15, 1) forwards;
  animation-delay: 0.8s;
}

@keyframes orangeBarIn {
  0% {
    transform: scaleX(0) translateZ(0);
  }
  100% {
    transform: scaleX(1) translateZ(0);
  }
}

.js-icon {
  position: absolute;
  top: 160px;
  right: 120px;
  width: 140px;
  z-index: 1;

  @media screen and (max-width: 992px) {
    display: none;
  }
}

.vue-icon {
  position: absolute;
  bottom: 140px;
  left: 130px;
  width: 60px;
  z-index: 1;

  @media screen and (max-width: 992px) {
    display: none;
  }
}

.icon-pop-enter-active,
.icon-pop-leave-active {
  transition: all 1s cubic-bezier(0.7, 0, 0, 1);
}

.icon-pop-enter-from, .icon-pop-leave-to {
  opacity: 0;
  transform: scale(0.3);
}

</style>
