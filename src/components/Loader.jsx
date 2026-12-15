import { useId, useLayoutEffect, useRef } from "react";
import gsap from "gsap";

const TITLE = "FitMom Club";
// One long wavy shape, repeating every 200 units
const WAVE = `M-400 0 q50 -14 100 0 ${"t100 0 ".repeat(11)}V200 H-400 Z`;
const TEXT = {
  x: 300,
  y: 95,
  textAnchor: "middle",
  textLength: 570,
  lengthAdjust: "spacingAndGlyphs",
  fontSize: 100,
  fontWeight: 700,
};
const MAX_WAIT = 6000; // never trap visitors on a slow connection
const HARD_STOP = MAX_WAIT + 3500; // last resort if the animation itself ever stalls (iOS Low Power Mode, throttled tabs)

// Resolves when the page's eager images and fonts are ready
function siteReady() {
  const images = Array.from(document.images)
    .filter((img) => img.loading !== "lazy" && !img.complete)
    .map(
      (img) =>
        new Promise((resolve) => {
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
        })
    );
  return Promise.race([
    Promise.all([document.fonts.ready, ...images]),
    new Promise((resolve) => setTimeout(resolve, MAX_WAIT)),
  ]);
}

export default function Loader({ onDone }) {
  const root = useRef(null);
  const done = useRef(onDone);
  const clipId = `water-${useId().replace(/:/g, "")}`;
  done.current = onDone;

  useLayoutEffect(() => {
    // Stop the page scrolling behind the loader
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(failsafe);
      document.body.style.overflow = overflow;
      done.current?.();
    };
    const failsafe = setTimeout(finish, HARD_STOP);

    const mm = gsap.matchMedia(root);
    let active = true;
    const ready = siteReady();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // The two waves flow in opposite directions
      gsap.fromTo("[data-wave-front]", { x: 0 }, { x: -200, duration: 1.2, ease: "none", repeat: -1 });
      gsap.fromTo("[data-wave-back]", { x: -200 }, { x: 0, duration: 1.8, ease: "none", repeat: -1 });

      const tl = gsap
        .timeline({ onComplete: finish })
        // quicker word reveal
        .from("[data-word]", { yPercent: 110, duration: 0.5, ease: "power4.out" })
        // water starts rising almost immediately and fills faster
        .fromTo("[data-level]", { y: 130 }, { y: -5, duration: 1.4, ease: "sine.inOut" }, 0.1)
        // hold here until the site has loaded
        .addPause("+=0", () => ready.then(() => active && tl.play()))
        .to("[data-word]", { yPercent: -110, duration: 0.5, ease: "power3.in" })
        .to(root.current, { yPercent: -100, duration: 0.8, ease: "power4.inOut" });
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      ready.then(() => active && finish());
    });

    return () => {
      active = false;
      clearTimeout(failsafe);
      mm.revert();
      document.body.style.overflow = overflow;
    };
  }, []);

  return (
    <div
      ref={root}
      role="status"
      aria-label="Loading FitMom Club"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-white font-sans text-black"
    >
      <div aria-hidden="true" className="w-[80vw] max-w-md overflow-hidden">
        <div data-word>
          <svg viewBox="0 0 600 130" className="block w-full">
            <defs>
              <clipPath id={clipId}>
                <text {...TEXT}>{TITLE}</text>
              </clipPath>
            </defs>
            <text {...TEXT} className="fill-neutral-200 motion-reduce:fill-black">{TITLE}</text>
            <g clipPath={`url(#${clipId})`} className="motion-reduce:hidden">
              <g data-level transform="translate(0 130)">
                <path data-wave-back d={WAVE} className="fill-[#f9d852]" />
                <g transform="translate(0 8)">
                  <path data-wave-front d={WAVE} className="fill-black" />
                </g>
              </g>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}