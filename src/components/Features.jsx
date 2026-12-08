import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Neutral palette with one soft yellow accent
const FEATURES = [
  {
    title: "Personalised Nutrition",
    text: "Diet plans that fit your lifestyle and food preferences.",
    bg: "#f4f4f2",
    fg: "#000",
  },
  {
    title: "Guided Workouts",
    text: "Fitness programs tailored to your goals and fitness level.",
    bg: "#14110d",
    fg: "#fff",
  },
  {
    title: "Expert Support",
    text: "Professional guidance throughout your journey.",
    bg: "#fdf3bf",
    fg: "#000",
  },
  {
    title: "Progress Monitoring",
    text: "Regular reviews and adjustments based on your progress.",
    bg: "#e8e8e5",
    fg: "#000",
  },
];

export default function Features() {
  const root = useRef(null);

  // Cards rise in with a slight tilt, then hand the transform back to CSS hover
  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-card]", {
        y: 70,
        rotation: 4,
        autoAlpha: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.12,
        clearProps: "transform,opacity,visibility",
        scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={root}
      id="programs"
      aria-label="What you get at Fitmom Club"
      className="bg-white px-5 py-14 font-sans text-black md:px-[50px] md:py-24"
    >
      <h2 className="m-0 mb-8 max-w-[18ch] text-[8.6vw] font-bold leading-[1.12] tracking-[-0.04em] md:mb-14 md:text-[3.6vw] md:leading-[1.1]">
        Everything you need, in one place.
      </h2>

      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 md:gap-5 lg:grid-cols-4">
        {FEATURES.map((f, i) => (
          <li
            key={f.title}
            data-card
            style={{ backgroundColor: f.bg, color: f.fg }}
            className="flex min-h-[13rem] min-w-0 flex-col justify-between gap-4 rounded-2xl p-4 transition-transform duration-500 ease-out will-change-transform hover:-translate-y-2 hover:-rotate-2 sm:min-h-[15rem] sm:rounded-3xl sm:p-6 md:min-h-[22rem] md:p-7"
          >
            <span
              aria-hidden="true"
              className="text-[2.5rem] font-black leading-none tracking-[-0.05em] sm:text-[3.5rem] md:text-[4.5rem]"
            >
              {String(i + 1).padStart(2, "0")}
            </span>

            <div>
              <h3 className="m-0 break-words text-[0.95rem] font-extrabold leading-[1.15] tracking-[-0.03em] sm:text-2xl md:text-[1.7rem]">
                {f.title}
              </h3>
              <p className="m-0 mt-2 text-[0.8rem] font-medium leading-[1.35] tracking-tight opacity-80 sm:mt-3 sm:text-[0.95rem] md:text-base">
                {f.text}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}