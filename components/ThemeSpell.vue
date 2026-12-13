<template>
  <div ref="root" class="theme-spell" :class="{'theme-spell--open': open, 'theme-spell--ready': ready}">

    <!-- The wand: the easter egg's trigger -->
    <button type="button" class="theme-spell__wand mouse-md" :class="{'theme-spell__wand--hint': hint}"
            :aria-expanded="open" aria-controls="theme-orbs" aria-label="Magic wand: change the site theme"
            @click="toggle">
      <i class="fa-solid fa-wand-sparkles lead-icon" aria-hidden="true"></i>
    </button>

    <!-- Sparks that burst from the wand when it is cast -->
    <div v-if="burst" :key="burst" class="theme-spell__sparks" aria-hidden="true">
      <span v-for="n in 10" :key="n" class="spark" :style="{'--a': (n * 36) + 'deg', '--d': (40 + (n % 3) * 18) + 'px'}"></span>
    </div>

    <!-- Theme orbs orbiting out of the wand -->
    <ul id="theme-orbs" class="theme-spell__orbs" :aria-hidden="!open">
      <li v-for="(theme, i) in themes" :key="theme.id" class="orb-item" :style="orbPosition(i)">
        <button type="button" class="orb mouse-sm" :class="{'orb--active': theme.id === activeOrb}"
                :style="{background: theme.orbBackground ?? `radial-gradient(circle at 30% 28%, ${theme.orb[2]} 0%, ${theme.orb[1]} 45%, ${theme.orb[0]} 100%)`}"
                :tabindex="open ? 0 : -1" :aria-pressed="theme.id === activeOrb" :aria-label="`Theme: ${theme.name}`"
                @mouseenter="preview(theme.id)" @focus="preview(theme.id)"
                @mouseleave="preview(null)" @blur="preview(null)" @click="choose(theme.id)">
          <span class="orb__label">{{ theme.name }}</span>
        </button>
      </li>
    </ul>

  </div>
</template>

<script setup>

import {useEventListener, useWindowSize} from "@vueuse/core";

const {themes, themeId, setTheme, preview} = useTheme();
const heroRipple = useState('heroRipple', () => 0);
const heroRippleCenter = useState('heroRippleCenter', () => [0, -0.1]);

const root = ref(null);
const open = ref(false);
const burst = ref(0);
const hint = ref(false);
const ready = ref(false);
// The saved theme is only known in the browser (localStorage), so the server always renders Deep Sea.
// Mark the active orb only after mounting, so hydration does not leave the server's choice in place.
const mounted = ref(false);
const activeOrb = computed(() => mounted.value ? themeId.value : null);
const {width} = useWindowSize();

const WAND_FOUND_KEY = 'gr-wand-found';

/**
 * Orbs sit on an arc above and to the right of the wand
 */
const orbPosition = (i) => {
  // the window size is only known in the browser: use the desktop radius until mounted so server and client agree
  const radius = mounted.value && width.value < 992 ? 128 : 176;
  // from almost straight up to just right of the wand; further left would leave the screen
  const start = -88, end = 2;
  const angle = (start + (end - start) * (i / (themes.length - 1))) * Math.PI / 180;
  return {
    // rounded: Math.sin/cos can differ in the last digit between Node and the browser (hydration mismatch)
    '--x': `${(Math.cos(angle) * radius).toFixed(2)}px`,
    '--y': `${(Math.sin(angle) * radius).toFixed(2)}px`,
    '--i': i,
  };
};

/**
 * Send a ripple through the WebGL background, starting at the wand
 */
const rippleFromWand = () => {
  const canvas = document.getElementById('hero-canvas');
  const wand = root.value?.querySelector('.theme-spell__wand');
  if (!canvas || !wand) {
    return;
  }
  const c = canvas.getBoundingClientRect();
  const w = wand.getBoundingClientRect();
  const x = ((w.left + w.width / 2 - c.left) / c.width) * 2 - 1;
  const y = 1 - ((w.top + w.height / 2 - c.top) / c.height) * 2;
  heroRippleCenter.value = [x, y];
  heroRipple.value++;
};

const toggle = () => {
  open.value = !open.value;
  if (open.value) {
    burst.value++;
    hint.value = false;
    rippleFromWand();
    try { localStorage.setItem(WAND_FOUND_KEY, '1'); } catch { /* ignore */ }
  } else {
    preview(null);
  }
};

const close = () => {
  open.value = false;
  preview(null);
};

const choose = (id) => {
  setTheme(id);
  rippleFromWand();
  close();
};

onMounted(() => {
  // The intro (fade in after 1s, lasting 1s) has finished by now
  mounted.value = true;

  const readyTimer = setTimeout(() => { ready.value = true; }, 2100);
  onBeforeUnmount(() => clearTimeout(readyTimer));

  // Close on Escape or a click elsewhere, only while the orbs are out
  useEventListener(document, 'keydown', (event) => {
    if (open.value && event.key === 'Escape') {
      close();
      root.value?.querySelector('.theme-spell__wand')?.focus();
    }
  });
  useEventListener(document, 'pointerdown', (event) => {
    if (open.value && root.value && !root.value.contains(event.target)) {
      close();
    }
  });

  // A quiet hint for visitors who haven't found the wand yet: a small wiggle now and then
  let found = false;
  try { found = localStorage.getItem(WAND_FOUND_KEY) === '1'; } catch { /* ignore */ }
  if (!found && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const timer = setInterval(() => {
      if (open.value) {
        return;
      }
      hint.value = false;
      requestAnimationFrame(() => { hint.value = true; });
    }, 9000);
    onBeforeUnmount(() => clearInterval(timer));
  }
});

onBeforeUnmount(() => preview(null));

</script>

<style lang="scss" scoped>

.theme-spell {
  position: relative;
  display: inline-block;
  z-index: 20;
}

.theme-spell__wand {
  background: none;
  border: 0;
  padding: 0;
  cursor: pointer;
  display: block;
  line-height: 1;
  border-radius: 8px;

  &:focus-visible {
    outline: 2px solid var(--accent, #12A9B2);
    outline-offset: 6px;
  }
}

.lead-icon {
  color: var(--ink, #F2F2F2);
  font-size: 40px;
  // a faint glow in the theme's accent, stronger on hover / while casting
  text-shadow: 0 0 14px var(--accent, #12A9B2), 0 22px 30px rgba(0, 0, 0, 0.2);
  animation: leadIconAnimation 1s ease-in-out forwards;
  animation-delay: 1s;
  opacity: 0;
  transform: translateX(20px);
  display: inline-block;
  transition: color 0.4s ease, filter 0.4s ease;

  @media screen and (max-width: 992px) {
    font-size: 28px;
  }
}

.theme-spell__wand:hover .lead-icon,
.theme-spell--open .lead-icon {
  color: var(--accent-light, #BBDEDC);
  filter: drop-shadow(0 0 10px var(--accent, #12A9B2));
}

/* After the intro has played once, the icon stays put; cast and hint animations then play on top */
.theme-spell--ready .lead-icon {
  animation: none;
  opacity: 1;
  transform: none;
}

.theme-spell--open .theme-spell__wand .lead-icon {
  animation: wandCast 0.6s cubic-bezier(0.3, 0, 0.2, 1);
  opacity: 1;
  transform: none;
}

.theme-spell__wand--hint .lead-icon {
  animation: wandHint 0.9s ease-in-out;
  opacity: 1;
  transform: none;
}

@keyframes leadIconAnimation {
  0% { opacity: 0; transform: translateX(20px); }
  100% { opacity: 1; transform: translateX(0); }
}

@keyframes wandCast {
  0% { rotate: 0deg; }
  35% { rotate: -24deg; scale: 1.12; }
  70% { rotate: 14deg; }
  100% { rotate: 0deg; scale: 1; }
}

@keyframes wandHint {
  0%, 100% { rotate: 0deg; }
  25% { rotate: -10deg; }
  50% { rotate: 8deg; }
  75% { rotate: -4deg; }
}

/* Sparks */
.theme-spell__sparks {
  position: absolute;
  left: 50%;
  top: 50%;
  pointer-events: none;
}

.spark {
  position: absolute;
  width: 6px;
  height: 6px;
  margin: -3px 0 0 -3px;
  border-radius: 50%;
  background: var(--accent-light, #BBDEDC);
  box-shadow: 0 0 8px var(--accent, #12A9B2);
  animation: sparkBurst 0.7s cubic-bezier(0.2, 0.7, 0.3, 1) forwards;
}

@keyframes sparkBurst {
  0% { transform: rotate(var(--a)) translateX(0) scale(1); opacity: 1; }
  100% { transform: rotate(var(--a)) translateX(var(--d)) scale(0.2); opacity: 0; }
}

/* Orbs */
.theme-spell__orbs {
  list-style: none;
  margin: 0;
  padding: 0;
  position: absolute;
  left: 50%;
  top: 50%;
  pointer-events: none;
}

.orb-item {
  position: absolute;
  left: 0;
  top: 0;
  transform: translate(-50%, -50%) rotate(-120deg) scale(0);
  opacity: 0;
  transition: transform 0.35s cubic-bezier(0.6, 0, 0.4, 1), opacity 0.25s ease;
  transition-delay: calc((6 - var(--i)) * 25ms);
}

/* The hovered / focused orb (and its name tag) sits above its neighbours */
.orb-item:hover, .orb-item:focus-within {
  z-index: 5;
}

.theme-spell--open .orb-item {
  transform: translate(calc(var(--x) - 50%), calc(var(--y) - 50%)) rotate(0deg) scale(1);
  opacity: 1;
  pointer-events: auto;
  transition: transform 0.6s cubic-bezier(0.2, 1.3, 0.4, 1), opacity 0.3s ease;
  transition-delay: calc(var(--i) * 55ms);
}

// No border: the sphere is shaded with inner shadows; a white ring appears only when active or hovered
$orb-shading: inset -5px -7px 12px rgba(0, 0, 0, 0.38), inset 3px 4px 8px rgba(255, 255, 255, 0.12);

.orb {
  position: relative;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 0;
  padding: 0;
  cursor: pointer;
  box-shadow: $orb-shading, 0 6px 18px rgba(0, 0, 0, 0.35);
  transition: transform 0.25s ease, box-shadow 0.25s ease;

  &:hover, &:focus-visible {
    transform: scale(1.18);
    box-shadow: $orb-shading, 0 0 0 2px rgba(255, 255, 255, 0.85), 0 0 22px rgba(255, 255, 255, 0.25);
    outline: none;
  }
}

.orb--active {
  box-shadow: $orb-shading, 0 0 0 2px #FFFFFF, 0 0 0 5px rgba(255, 255, 255, 0.18), 0 6px 18px rgba(0, 0, 0, 0.35);
}

.orb__label {
  position: absolute;
  left: 50%;
  top: calc(100% + 8px);
  transform: translateX(-50%) translateY(-4px);
  white-space: nowrap;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  color: #F2F2F2;
  background: rgba(10, 22, 34, 0.85);
  padding: 3px 8px;
  border-radius: 6px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.orb:hover .orb__label, .orb:focus-visible .orb__label {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

@media (prefers-reduced-motion: reduce) {
  .orb-item, .theme-spell--open .orb-item { transition: opacity 0.2s ease; }
  .spark { animation: none; display: none; }
  .theme-spell--open .theme-spell__wand .lead-icon { animation: none; opacity: 1; transform: none; }
}

</style>
