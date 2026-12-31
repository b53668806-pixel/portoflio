import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "lenis/dist/lenis.css";
gsap.registerPlugin(ScrollTrigger);
export const webgl = (() => {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
})();
export const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const lenis = reduce
  ? null
  : new Lenis({
      autoRaf: true,
      lerp: 0.105,
      anchors: false,
      allowNestedScroll: true,
    });
lenis?.on("scroll", ScrollTrigger.update);
export function jump(target, immediate = false) {
  if (lenis) lenis.scrollTo(target, { immediate, force: true });
  else if (typeof target === "string")
    document.querySelector(target)?.scrollIntoView();
  else window.scrollTo(0, target);
}
export function magnetic(e) {
  if (reduce || e.pointerType !== "mouse") return;
  const r = e.currentTarget.getBoundingClientRect();
  gsap.to(e.currentTarget, {
    x: (e.clientX - r.left - r.width / 2) * 0.24,
    y: (e.clientY - r.top - r.height / 2) * 0.24,
    duration: 0.3,
  });
}
export const magnet = {
  onPointerMove: magnetic,
  onPointerLeave: (e) =>
    gsap.to(e.currentTarget, {
      x: 0,
      y: 0,
      duration: 0.65,
      ease: "elastic.out(1,.5)",
    }),
};

