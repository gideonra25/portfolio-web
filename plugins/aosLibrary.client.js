import AOS from "aos";
import "aos/dist/aos.css";

export default defineNuxtPlugin(() => {
    if (process.client) {
        AOS.init({
            offset: -100,
            duration: 800,
            easing: 'ease-in-out-cubic',
            once: true
        });
    }
});
