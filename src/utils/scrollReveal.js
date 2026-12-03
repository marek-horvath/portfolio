const states = new WeakMap();

export default {
  mounted(element) {
    if (!("IntersectionObserver" in window) || !element.animate) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const state = { animation: null, observer: null, stop: null };
    state.stop = () => {
      state.observer.disconnect();
      state.animation?.cancel();
    };
    state.observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        state.observer.unobserve(element);
        // The homepage construction intro already animates initially visible content.
        if (element.closest("[data-swarm-building], .swarm-preparing") || motion.matches) continue;
        state.animation = element.animate(
          [{ opacity: 0.25, transform: "translateY(24px)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 600, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
      }
    }, { threshold: 0.06 });
    state.observer.observe(element);
    element.addEventListener("focusin", state.stop);
    motion.addEventListener("change", state.stop);
    states.set(element, { state, motion });
  },
  beforeUnmount(element) {
    const record = states.get(element);
    if (!record) return;
    record.state.stop();
    element.removeEventListener("focusin", record.state.stop);
    record.motion.removeEventListener("change", record.state.stop);
    states.delete(element);
  }
};
