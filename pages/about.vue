<template>
  <section class="page">

    <div class="container-xxxl">
      <div class="row mt-0 mt-lg-6">
        <main class="d-flex flex-column" itemscope itemtype="https://schema.org/Person">
          <div class="col-12 col-md-8 col-lg-7 col-xl-6 col-xxl-5 mb-4">
            <NuxtLink class="back-link mouse-md mt-4 mt-lg-0 mb-5 mb-lg-0 d-block text-end text-md-start" to="/">Back<i class="fa-solid fa-chevron-right fa-2x ps-3"></i></NuxtLink>
            <CodeTag class="mt-5 mb-5 d-none d-lg-block">about</CodeTag>
            <div class="d-flex flex-row align-items-center mb-5">
              <img src="~assets/images/headshot.jpg" alt="Hey I'm Gideon" class="headshot me-4 me-lg-5">
              <div>
                <h1 class="mb-1" itemprop="name">Gideon Ramot A P</h1>
                <StatusIndicator type="dark"/>
              </div>
            </div>
            <h2 class="my-4" itemprop="description">Software engineer building full-stack business applications, from system architecture to polished interfaces.</h2>
            <div itemprop="knowsAbout">
              <p>
                I'm Gideon, a software engineer based in Jakarta, Indonesia. I design and build web applications
                end to end: data models, backend services, and clean, responsive UIs, with
                <a href="https://laravel.com/" target="_blank" rel="noopener noreferrer" class="mouse-sm">Laravel</a>,
                <a href="https://vuejs.org/" target="_blank" rel="noopener noreferrer" class="mouse-sm">Vue</a> and
                <a href="https://react.dev/" target="_blank" rel="noopener noreferrer" class="mouse-sm">React</a>.
              </p>
              <p>
                Today I architect and develop a modular ERP for a commercial truck distributor. It has eleven
                business modules covering vehicle sales, aftersales service, warranty, billing, finance and travel
                management, all running on a shared multi-step approval engine. It also includes role-based access,
                e-signatures, generated PDF documents and a UI in three languages, backed by automated tests and
                CI/CD pipelines.
              </p>
              <p>
                My background in UI/UX design means I care about both the system behind a feature and how it
                feels to use.
              </p>
            </div>

            <h3 class="mt-5 mb-4">Experience</h3>
            <ul class="experience-list mb-4">
              <li><strong>Software Engineer</strong>: commercial truck distributor, enterprise ERP (Laravel, Vue, Inertia)</li>
              <li><strong>Front End Developer</strong>: RRI Digital &amp; Talenta HUB, media and HR platforms (Next.js, Material UI)</li>
              <li><strong>Intern</strong>: Telkomsel, network operations dashboard (Next.js, Knex, Nivo)</li>
              <li><strong>Web Developer</strong>: Bananabyte.id, client web development (React, Express, Prisma)</li>
            </ul>

            <h3 class="mt-5 mb-4">Toolkit</h3>
            <p class="mb-4">
              Laravel · PHP · Vue · Inertia · React · Next.js · TypeScript · Tailwind CSS · MySQL · Pest ·
              GitHub Actions · Figma
            </p>
          </div>
          <div class="col-12 col-md-8 col-lg-7 col-xl-6 col-xxxl-6">
            <div class="client-logo__container">
              <img src="~/assets/images/clients/laravel.svg" alt="Laravel logo" class="client-logo mouse-md">
              <img src="~/assets/images/clients/css.svg" alt="CSS logo" class="client-logo mouse-md">
              <img src="~/assets/images/clients/js.svg" alt="JS logo" class="client-logo mouse-md">
              <img src="~/assets/images/clients/ts.svg" alt="TS logo" class="client-logo mouse-md">
              <img src="~/assets/images/clients/figma.svg" alt="Figma logo" class="client-logo mouse-md">
              <img src="~/assets/images/clients/tailwind.svg" alt="Tailwind logo" class="client-logo mouse-md">
              <img src="~/assets/images/clients/react.svg" alt="React logo"
                   class="client-logo mouse-md">
              <img src="~/assets/images/clients/vue.svg" alt="Vue logo"
                   class="client-logo mouse-md">
              <img src="~/assets/images/clients/next.svg" alt="Next logo"
                   class="client-logo mouse-md">
              <img src="~/assets/images/clients/nuxt.svg" alt="Nuxt logo" class="client-logo mouse-md">
            </div>
          </div>
          <div class="col-12 col-md-8 col-lg-7 col-xl-6 col-xxl-5 mb-4 mb-lg-8">
            <h3 class="mt-5 mb-4">
              Get in Touch
            </h3>
            <p class="mb-5">
              I'm open to new opportunities and collaborations. Get in touch through the contact page, or email me at <a
                href="mailto:gideonnoedigp2504@gmail.com" class="mouse-sm" itemprop="email">gideonnoedigp2504@gmail.com</a>.
            </p>
            <ActionButton to="/contact" data-aos="fade-up" class="d-none d-lg-block">
              <i class="fa-solid fa-comment"></i>
              Let's Chat
            </ActionButton>
          </div>
        </main>

      </div>
    </div>

  </section>
</template>

<script setup>

useHead({
  title: 'About | Gideon Ramot, Software Engineer',
  meta: [
    {
      name: 'description',
      content: 'Software engineer in Jakarta, Indonesia, building full-stack business applications with Laravel, Vue and React, from system architecture to polished interfaces.'
    }
  ],
  bodyAttrs: {
    class: 'enable-scroll fixed-webgl'
  }
});

</script>

<style lang="scss" scoped>

.page-enter-active {
  transition: all 1.5s cubic-bezier(0.4, 0, 0, 1);
  transition-delay: 0.5s;
}

.page-leave-active {
  transition: all 1s;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
  transform: translateX(-10%) translateZ(0);
  transform-origin: left center;
}

.experience-list {
  padding-left: 0;
  list-style: none;

  li {
    padding: 8px 0;
    border-bottom: 1px solid rgba(33, 42, 54, 0.1);
  }
}

.client-logo__container {
  display: grid;
  gap: 5px;
  grid-template-columns: repeat(5, 1fr);

  @media screen and (max-width: 1200px) {
    grid-template-columns: repeat(4, 1fr);
  }

  @media screen and (max-width: 992px) {
    grid-template-columns: repeat(3, 1fr);
  }

  &:hover {
    .client-logo:not(:hover) {
      opacity: 0.2;
    }
  }
}

.client-logo {
  width: 100%;
  opacity: 1;
  transition: opacity 0.3s ease;
}

.back-link {
  color: #212A36;
  position: fixed;
  top: 40px;
  right: 60px;

  @media screen and (max-width: 992px) {
    position: relative;
    top: 0;
    left: 0;
  }
}

.headshot {
  width: 100px;
  border-radius: 50%;

  @media screen and (max-width: 992px) {
    width: 70px;
  }
}

</style>
