// Adapted from React Bits Spotlight Card by David Haz, MIT + Commons Clause.
// https://github.com/DavidHDev/react-bits/tree/main/src/content/Components/SpotlightCard

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

for (const card of document.querySelectorAll("[data-spotlight]")) {
  card.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || reducedMotion.matches) return;
    const bounds = card.getBoundingClientRect();
    card.style.setProperty("--spotlight-x", `${event.clientX - bounds.left}px`);
    card.style.setProperty("--spotlight-y", `${event.clientY - bounds.top}px`);
    card.setAttribute("data-lit", "");
  }, { passive: true });

  card.addEventListener("pointerleave", () => card.removeAttribute("data-lit"));
  card.addEventListener("pointercancel", () => card.removeAttribute("data-lit"));
}
