<template>

  <!-- WebGL Background -->
  <client-only>
    <LazyHero/>
  </client-only>

  <NuxtLayout>
    <NuxtPage/>
  </NuxtLayout>

  <!-- Falling leaves / petals for the seasonal themes (wand easter egg) -->
  <client-only>
    <ThemeParticles/>
  </client-only>

  <!-- Dynamic Cursor Element -->
  <client-only>
    <LazyCursor/>
  </client-only>


</template>

<script setup>
import {useHead} from "nuxt/app";
import {themeFavicon} from "~/utils/logo";

// The browser colour and favicon follow the wand theme (see composables/useTheme.js)
const {active: activeTheme} = useTheme();
const themeColor = computed(() => activeTheme.value.accent);
const favicon = computed(() => activeTheme.value.id === 'deepsea' ? '/favicon.svg' : themeFavicon(activeTheme.value));

useHead({
  title: 'Gideon Ramot | Software Engineer',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
  lang: 'en-US',
  charset: 'utf-8',
  htmlAttrs: {
    lang: 'en-US',
  },
  meta: [
    {
      hid: 'description',
      name: 'description',
      content: 'Gideon Ramot is a software engineer based in Jakarta, Indonesia, building full-stack business applications with Laravel, Vue and React, from system architecture to polished interfaces.'
    },
    {
      hid: 'theme-color',
      name: 'theme-color',
      content: themeColor
    },
    {
      hid: 'robots',
      name: 'robots',
      content: 'index, follow'
    },
    {
      hid: 'googlebot',
      name: 'googlebot',
      content: 'index, follow'
    },
    {
      hid: 'og:url',
      name: 'og:url',
      content: 'https://gideonrap.vercel.app'
    },
    {
      hid: 'og:title',
      name: 'og:title',
      content: 'Gideon Ramot | Software Engineer'
    },
    {
      hid: 'og:type',
      name: 'og:type',
      content: 'website'
    },
    {
      hid: 'og:image',
      name: 'og:image',
      content: 'https://gideonrap.vercel.app/cover.jpg'
    },
    {
      hid: 'og:image:alt',
      name: 'og:image:alt',
      content: 'Gideon Ramot | Software Engineer'
    },
    {
      hid: 'og:description',
      name: 'og:description',
      content: 'Gideon Ramot is a software engineer based in Jakarta, Indonesia, building full-stack business applications with Laravel, Vue and React, from system architecture to polished interfaces.'
    },
    {
      hid: 'og:site_name',
      name: 'og:site_name',
      content: 'Gideon Ramot | Software Engineer'
    },
    {
      hid: 'og:locale',
      name: 'og:locale',
      content: 'en_US'
    },
    {
      hid: 'twitter:card',
      name: 'twitter:card',
      content: 'summary_large_image'
    },
    {
      hid: 'twitter:url',
      name: 'twitter:url',
      content: 'https://gideonrap.vercel.app'
    },
    {
      hid: 'twitter:title',
      name: 'twitter:title',
      content: 'Gideon Ramot | Software Engineer'
    },
    {
      hid: 'twitter:description',
      name: 'twitter:description',
      content: 'Software engineer in Jakarta, Indonesia, building full-stack business applications.'
    },
    {
      hid: 'twitter:image',
      name: 'twitter:image',
      content: 'https://gideonrap.vercel.app/cover.jpg'
    },
    {
      hid: 'twitter:image:alt',
      name: 'twitter:image:alt',
      content: 'Gideon Ramot | Software Engineer'
    }
  ],
  link: [
    {rel: 'icon', type: 'image/svg+xml', href: favicon},
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap'
    },
    {rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'},
  ],
  // script: [
  //   {
  //     src="https://kit.fontawesome.com/9f47c46af7.js", async: true, crossorigin: 'anonymous'
  //   }
  // ],
});
</script>
