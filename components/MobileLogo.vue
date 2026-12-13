<template>
  <!-- On phones the bottom bar (with the logo) is hidden, so the logo sits in the top-right corner instead -->
  <div class="mobile-logo d-lg-none">
    <SiteLogo :size="44"/>
  </div>
</template>

<style lang="scss" scoped>

.mobile-logo {
  position: absolute;
  top: 18px;
  right: 18px;
  z-index: 30;
  opacity: 0;
  animation: mobileLogoIn 0.8s ease-out 0.6s forwards;
}

@keyframes mobileLogoIn {
  from { opacity: 0; transform: translateY(-6px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .mobile-logo {
    animation: none;
    opacity: 1;
  }
}

</style>
