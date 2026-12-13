// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-04-03',
  app: {
      pageTransition: {name: 'page', mode: 'out-in'},
      head: {
          meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
          script: [{src: 'https://kit.fontawesome.com/9f47c46af7.js', async: true, crossorigin: 'anonymous'},]
      }
  },

  css: ["@/assets/scss/app.scss"],

  vite: {
      css: {
          preprocessorOptions: {
              scss: {
                  // Bootstrap 5 still uses legacy Sass APIs; hide the noisy deprecation warnings
                  quietDeps: true,
                  silenceDeprecations: ['legacy-js-api', 'import', 'global-builtin', 'color-functions', 'if-function'],
              },
          },
      },
      server: {
          hmr: {
              port: 5050
          }
      }
  },

  devtools: {
    enabled: true,

    timeline: {
      enabled: true
    }
  }
});
