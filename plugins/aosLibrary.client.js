import AOS from "aos";
import "aos/dist/aos.css";

/**
 * Scroll-reveal animations. AOS adds classes to the DOM, so it starts only after Vue has
 * hydrated the server-rendered page; starting earlier causes hydration mismatch warnings.
 */
export default defineNuxtPlugin((nuxtApp) => {
    // app:suspense:resolve fires once the page has finished hydrating (app:mounted can come earlier)
    nuxtApp.hooks.hookOnce('app:suspense:resolve', () => {
        AOS.init({
            offset: -100,
            duration: 800,
            easing: 'ease-in-out-cubic',
            once: true
        });
    });
});
