import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
const WORDS = [
  "At", "FitMom", "Club,", "we", "believe", "every",
  "woman", "deserves", "a", "health", "and", "fitness",
  "journey", "that", "fits", "her", "life."
];

// Starting position [x%, y%] of each word. Needs one entry per word in WORDS.
const START = [
  [4, 125],  // At
  [40, 114], // FitMom
  [62, 132], // Club,
  [80, 120], // we
  [92, 78],  // believe
  [1, 142],  // every
  [72, 35],  // woman
  [60, 44],  // deserves
  [45, 136], // a
  [58, 22],  // health
  [15, 128], // and
  [25, 146], // fitness
  [70, 140], // journey
  [54, 71],  // that
  [30, 60],  // fits
  [85, 100], // her
  [10, 50],  // life.
];

export default function Manifesto() {
  const section = useRef(null);
  const stage = useRef(null);
  const group = useRef(null);
  const para = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    // ---------- desktop / tablet: scattered words fly together (pinned) ----------
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const words = gsap.utils.toArray("[data-w]", section.current);

      const scatter = () => {
        const w = stage.current.clientWidth;
        const h = stage.current.clientHeight;
        words.forEach((el, i) => {
          // fall back to cycling through START so a missing entry never crashes
          const [sx, sy] = START[i] || START[i % START.length];
          gsap.set(el, {
            x: (sx / 100) * w - el.offsetLeft,
            y: (sy / 100) * h - el.offsetHeight / 2 - el.offsetTop,
          });
        });
      };
      scatter();
      ScrollTrigger.addEventListener("refreshInit", scatter);
      document.fonts?.ready.then(() => ScrollTrigger.refresh()); // measure after the font loads

      gsap
        .timeline({
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: "+=150%", // scroll length while pinned (was 250%)
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        })
        .to(words, { x: 0, y: 0, ease: "power1.inOut", duration: 1, stagger: 0.02 }, 0)
        .to(group.current, { y: "-30vh", ease: "power2.inOut", duration: 0.6 }, 1.3)
        .fromTo(
          para.current,
          { autoAlpha: 0, y: "18vh" },
          { autoAlpha: 1, y: 0, ease: "power2.out", duration: 0.6 },
          1.4
        );

      return () => ScrollTrigger.removeEventListener("refreshInit", scatter);
    });

    // ---------- mobile: no pin, no scatter, just a simple fade in ----------
    mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-fade]", {
        autoAlpha: 0,
        y: 24,
        duration: 0.8,
        ease: "power2.out",
        stagger: 0.2,
        scrollTrigger: { trigger: section.current, start: "top 80%", once: true },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={section} className="relative overflow-hidden bg-white pt-14 font-sans text-black md:h-svh md:py-0">
      <div ref={stage} className="relative overflow-hidden md:h-svh">
        <div ref={group} className="md:pt-[36vh]">
          <p
            data-fade
            className="m-0 w-full px-5 text-[8.6vw] font-bold leading-[1.12] tracking-[-0.04em] md:px-[50px] md:text-[4.8vw] md:leading-[1.2]"
          >
            {WORDS.map((w, i) => (
              <span
                key={i}
                data-w
                className={`inline-block will-change-transform ${
                  i === 0 ? " whitespace-nowrap" : ""
                } ${i === WORDS.length - 1 ? "" : "mr-[0.26em]"}`}
              >
                {w}
              </span>
            ))}
          </p>

          <p
            data-fade
            ref={para}
            className="mt-6 max-w-[34rem] px-5 text-sm font-medium leading-[1.4] md:ml-[19vw] md:mt-[8vh] md:max-w-[30vw] md:px-0 md:text-[1.5vw]"
          >
            From pregnancy and postpartum recovery to weight management, hormonal wellness and building strength, our experts create personalised nutrition and fitness programs around your body, lifestyle and goals.

No one-size-fits-all plans. Just the right guidance, consistent support and sustainable progress.
          </p>
        </div>
      </div>
    </section>
  );
}