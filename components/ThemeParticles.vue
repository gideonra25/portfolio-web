<template>
  <canvas ref="canvas" class="theme-particles" aria-hidden="true"></canvas>
</template>

<script setup>

/**
 * Falling ornaments for the seasonal themes: maple leaves (Musim Gugur) and petals (Sakura).
 * Drawn on a transparent canvas over the page that never takes clicks. Petals drift a little
 * towards the cursor. Nothing runs while no seasonal theme is active or when the visitor
 * prefers reduced motion.
 */

import {useMouse, useWindowSize} from "@vueuse/core";

const {active} = useTheme();
const canvas = ref(null);
const {width, height} = useWindowSize();
const {x: mouseX} = useMouse({type: 'client'});

const MAX = 34;
const particles = [];
let ctx = null;
let frame = null;
let lastSpawn = 0;
let reducedMotion = false;
let dirty = false;

const PALETTES = {
  maple: ['#F2662B', '#FF9A3D', '#E8432A', '#FFC14D', '#F57F3A'],
  petal: ['#FFD3E0', '#FFB0C8', '#FF8DB3', '#FFE6EE', '#FF9EBB'],
};

// A simple five-lobed maple leaf, about 2 units across, centred on 0,0
const mapleLeaf = new Path2D('M0 -1 L0.22 -0.45 L0.75 -0.7 L0.55 -0.15 L1 0.05 L0.45 0.25 L0.55 0.7 L0.08 0.45 L0 1 L-0.08 0.45 L-0.55 0.7 L-0.45 0.25 L-1 0.05 L-0.55 -0.15 L-0.75 -0.7 L-0.22 -0.45 Z');
// A petal with a small notch at its tip
const petal = new Path2D('M0 1 C -0.7 0.5 -0.6 -0.6 -0.12 -1 L0 -0.78 L0.12 -1 C 0.6 -0.6 0.7 0.5 0 1 Z');

const spawn = (kind, initial = false) => {
  const size = kind === 'maple' ? 9 + Math.random() * 8 : 6 + Math.random() * 5;
  particles.push({
    kind,
    x: Math.random() * width.value,
    y: initial ? Math.random() * height.value : -20,
    size,
    vy: 0.45 + Math.random() * 0.7,
    sway: Math.random() * Math.PI * 2,
    swaySpeed: 0.008 + Math.random() * 0.012,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.03,
    flip: Math.random() * Math.PI * 2,
    color: PALETTES[kind][Math.floor(Math.random() * PALETTES[kind].length)],
    alpha: 0,
  });
};

const tick = (now) => {
  frame = requestAnimationFrame(tick);
  const kind = active.value.particles;
  const c = canvas.value;
  if (!c || !ctx) {
    return;
  }
  if (c.width !== width.value || c.height !== height.value) {
    c.width = width.value;
    c.height = height.value;
  }

  // Nothing to draw (no seasonal theme and the last particles have faded): clear once, then idle
  if ((!kind || reducedMotion) && particles.length === 0) {
    if (dirty) {
      ctx.clearRect(0, 0, c.width, c.height);
      dirty = false;
    }
    return;
  }
  dirty = true;

  if (kind && !reducedMotion && particles.length < MAX && now - lastSpawn > 420) {
    spawn(kind);
    lastSpawn = now;
  }

  ctx.clearRect(0, 0, c.width, c.height);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    const leaving = p.kind !== kind;
    p.alpha = Math.max(0, Math.min(0.95, p.alpha + (leaving ? -0.03 : 0.02)));
    p.sway += p.swaySpeed;
    p.flip += 0.03;
    p.rot += p.vr;
    p.y += p.vy;
    p.x += Math.sin(p.sway) * 0.6;
    if (p.kind === 'petal') {
      // a gentle pull towards the cursor
      p.x += Math.max(-0.4, Math.min(0.4, (mouseX.value - p.x) * 0.0006));
    }
    if (p.y > c.height + 30 || (leaving && p.alpha === 0)) {
      particles.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(p.size * Math.max(0.25, Math.abs(Math.cos(p.flip))), p.size);
    ctx.fillStyle = p.color;
    ctx.fill(p.kind === 'maple' ? mapleLeaf : petal);
    ctx.restore();
  }
};

onMounted(() => {
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  ctx = canvas.value.getContext('2d');
  if (active.value.particles && !reducedMotion) {
    for (let i = 0; i < 12; i++) {
      spawn(active.value.particles, true);
    }
  }
  frame = requestAnimationFrame(tick);
});

onBeforeUnmount(() => cancelAnimationFrame(frame));

</script>

<style scoped>

.theme-particles {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 40;
}

</style>
