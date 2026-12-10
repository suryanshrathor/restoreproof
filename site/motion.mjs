const gsap = globalThis.gsap;
const clearProps = "opacity,transform";
let motionEnabled = false;
let isInitialLoad = true;
let resultTimeline;

gsap?.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
  motionEnabled = true;
  if (isInitialLoad) {
    gsap.timeline({ defaults: { duration: 0.42, ease: "power2.out", clearProps } })
      .addLabel("intro")
      .from(".intro-copy h1, .intro-copy > p", { y: 14, opacity: 0.78, stagger: 0.07 }, "intro")
      .from(".preview-window", { y: 12, scale: 0.98, opacity: 0.72 }, "intro+=0.07")
      .from(".preview-window li", { x: -8, opacity: 0.55, stagger: 0.06 }, "intro+=0.18");
  }

  return () => {
    motionEnabled = false;
    clearResultMotion();
  };
});
isInitialLoad = false;

export function clearResultMotion() {
  resultTimeline?.revert();
  resultTimeline = undefined;
}

export function revealResultMotion(results, hasDifferences) {
  clearResultMotion();
  if (!motionEnabled) return;

  resultTimeline = gsap.timeline({ defaults: { duration: 0.28, ease: "power2.out", clearProps } })
    .addLabel("result")
    .from(results.querySelectorAll(".metric"), { y: 9, opacity: 0.64, stagger: 0.045 }, "result");

  if (hasDifferences) {
    resultTimeline.from(results.querySelector(".difference-panel"), { y: 7, opacity: 0.72 }, "result+=0.1");
  }
}
