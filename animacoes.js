const { gsap, ScrollTrigger } = window;

if (!gsap || !ScrollTrigger) {
  console.error("GSAP or ScrollTrigger failed to load; motion enhancements are disabled.");
} else {
  gsap.registerPlugin(ScrollTrigger);

  const motion = gsap.matchMedia();
  motion.add("(prefers-reduced-motion: no-preference)", () => {
    const introHeading = document.querySelector(".hero h1");
    const introButtons = gsap.utils.toArray(".hero-actions .btn");
    if (introHeading || introButtons.length) {
      const intro = gsap.timeline({ defaults: { ease: "power2.out" } });
      if (introHeading) intro.from(introHeading, { y: 22, autoAlpha: 0, duration: 0.72 });
      if (introButtons.length) {
        intro.from(introButtons, { y: 12, autoAlpha: 0, duration: 0.42, stagger: 0.08 }, introHeading ? "-=0.28" : undefined);
      }
    }

    const revealElements = gsap.utils.toArray("[data-reveal]");
    revealElements.forEach((element) => {
      gsap.from(element, {
        y: 18,
        autoAlpha: 0,
        duration: 0.65,
        ease: "power2.out",
        scrollTrigger: { trigger: element, start: "top 88%", once: true }
      });
    });

    const staggerElements = gsap.utils.toArray("[data-stagger-item]");
    if (staggerElements.length) {
      ScrollTrigger.batch(staggerElements, {
        start: "top 86%",
        interval: 0.12,
        batchMax: 3,
        once: true,
        onEnter: (elements) => gsap.from(elements, {
          y: 18,
          autoAlpha: 0,
          duration: 0.62,
          stagger: 0.09,
          ease: "power2.out",
          overwrite: "auto"
        })
      });
    }

    const removeListeners = [];
    gsap.utils.toArray(".btn, .nav-links a, .gallery-image, .button, .text-link").forEach((element) => {
      const onEnter = () => gsap.to(element, { y: -2, duration: 0.18, ease: "power2.out", overwrite: "auto" });
      const onLeave = () => gsap.to(element, { y: 0, duration: 0.2, ease: "power2.out", overwrite: "auto" });

      element.addEventListener("pointerenter", onEnter);
      element.addEventListener("pointerleave", onLeave);
      element.addEventListener("focus", onEnter);
      element.addEventListener("blur", onLeave);
      removeListeners.push(() => {
        element.removeEventListener("pointerenter", onEnter);
        element.removeEventListener("pointerleave", onLeave);
        element.removeEventListener("focus", onEnter);
        element.removeEventListener("blur", onLeave);
      });
    });

    const refreshTriggers = () => ScrollTrigger.refresh();
    if (document.readyState === "complete") {
      refreshTriggers();
    } else {
      window.addEventListener("load", refreshTriggers, { once: true });
    }

    return () => {
      removeListeners.forEach((remove) => remove());
      window.removeEventListener("load", refreshTriggers);
    };
  });
}
