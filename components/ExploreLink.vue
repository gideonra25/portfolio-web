<template>
  <!-- Mobile "Explore" call to action, written like a line of code: explore.projects() -->
  <NuxtLink to="/portfolio" class="explore-link mouse-md" aria-label="Explore projects">
    <span class="explore-link__code" aria-hidden="true">
      <span class="explore-link__fn">explore</span><span class="explore-link__paren">.</span><span class="explore-link__arg">projects</span><span class="explore-link__paren">()</span>
    </span>
    <span class="explore-link__arrow" aria-hidden="true">
      <span class="explore-link__line"></span>
      <i class="fa-solid fa-chevron-right"></i>
    </span>
  </NuxtLink>
</template>

<style lang="scss" scoped>

.explore-link {
  position: relative;
  display: inline-flex;
  align-items: stretch;
  height: 48px;
  border-radius: 8px;
  overflow: hidden;
  text-decoration: none;
  font-family: "JetBrains Mono", monospace;
  font-size: 0.95rem;
  color: var(--ink, #F2F2F2);
  // dark glass so the WebGL background still shows through
  background: rgba(8, 14, 24, 0.55);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  // a thin border in the theme accent
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent, #12A9B2) 55%, transparent),
              0 8px 24px rgba(0, 0, 0, 0.25);
  transition: box-shadow 0.3s ease, transform 0.3s ease;

  // a soft light sweeping across now and then, in the accent colour
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(105deg, transparent 35%, color-mix(in srgb, var(--accent-light, #BBDEDC) 28%, transparent) 50%, transparent 65%);
    transform: translateX(-100%);
    animation: exploreSweep 4.5s ease-in-out 2.5s infinite;
    pointer-events: none;
  }

  &:active {
    transform: scale(0.97);
  }

  &:hover, &:focus-visible {
    outline: none;
    box-shadow: inset 0 0 0 1px var(--accent, #12A9B2),
                0 0 22px color-mix(in srgb, var(--accent, #12A9B2) 40%, transparent);

    .explore-link__line {
      width: 26px;
    }
  }
}

// the global typography rule gives every <span> Inter, so set the code font on the spans themselves
.explore-link__code, .explore-link__code span {
  font-family: "JetBrains Mono", monospace;
}

.explore-link__code {
  display: flex;
  align-items: center;
  padding: 0 4px 0 18px;
  white-space: nowrap;
}

.explore-link__fn {
  color: var(--accent-light, #BBDEDC);
  font-weight: 600;
  transition: color 0.6s ease;
}

.explore-link__paren {
  color: var(--muted, #AFBFD6);
}

.explore-link__arg {
  color: var(--ink, #F2F2F2);
}

.explore-link__arrow {
  display: flex;
  align-items: center;
  gap: 0;
  padding: 0 14px 0 10px;
  color: var(--accent-light, #BBDEDC);

  i {
    font-size: 0.8rem;
    margin-left: -3px;
  }
}

// the arrow's shaft: a line with a light travelling along it
.explore-link__line {
  position: relative;
  width: 18px;
  height: 2px;
  border-radius: 1px;
  background: color-mix(in srgb, var(--accent-light, #BBDEDC) 45%, transparent);
  overflow: hidden;
  transition: width 0.3s ease;

  &::after {
    content: "";
    position: absolute;
    top: 0;
    left: -60%;
    width: 60%;
    height: 100%;
    background: var(--accent-light, #BBDEDC);
    animation: exploreFlow 1.6s ease-in-out infinite;
  }
}

@keyframes exploreSweep {
  0% { transform: translateX(-100%); }
  35%, 100% { transform: translateX(100%); }
}

@keyframes exploreFlow {
  0% { left: -60%; }
  100% { left: 100%; }
}

@media (prefers-reduced-motion: reduce) {
  .explore-link::after, .explore-link__line::after {
    animation: none;
  }
}

</style>
