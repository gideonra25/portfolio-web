<template>
  <NuxtLink to="/">
    <!-- Inline so the letter, glow and spark follow the theme (--ink, --accent, --accent-light) -->
    <svg class="main-logo mouse-md" viewBox="0 0 64 64" :width="size" :height="size" role="img"
         aria-label="Gideon Ramot logo: a bold G with a spark">
      <defs>
        <radialGradient :id="glowId" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" style="stop-color: var(--accent, #12A9B2)" stop-opacity="0.7"/>
          <stop offset="1" style="stop-color: var(--accent, #12A9B2)" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle :cx="LOGO_GLOW.cx" :cy="LOGO_GLOW.cy" :r="LOGO_GLOW.r" :fill="`url(#${glowId})`"/>
      <path class="main-logo__letter" :class="{'main-logo__letter--dark': type === 'dark'}"
            :transform="LOGO_G_TRANSFORM" :d="LOGO_G_PATH"/>
      <path class="main-logo__spark" :d="LOGO_SPARK_PATH"/>
    </svg>
  </NuxtLink>
</template>

<script setup>

import {LOGO_G_PATH, LOGO_G_TRANSFORM, LOGO_SPARK_PATH, LOGO_GLOW} from '~/utils/logo';

defineProps({
  size: {
    type: Number,
    default: 64
  },
  // 'white' = light ink for dark backgrounds, 'dark' = dark ink for light backgrounds
  type: {
    type: String,
    default: 'white'
  }
});

const glowId = `logo-glow-${useId()}`;

</script>

<style scoped>

.main-logo {
  display: block;
}

.main-logo stop {
  transition: stop-color 0.6s ease;
}

.main-logo__letter {
  fill: var(--ink, #F2F2F2);
  transition: fill 0.6s ease;
}

.main-logo__letter--dark {
  fill: #0A1622;
}

.main-logo__spark {
  fill: var(--accent-light, #BBDEDC);
  transition: fill 0.6s ease;
}

</style>
