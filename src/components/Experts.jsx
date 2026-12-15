import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import jananie from "../assets/team/jananie.webp";
import suha from "../assets/team/suha.webp";
import dhanya from "../assets/team/dhanya.webp";

gsap.registerPlugin(ScrollTrigger);

const HEADLINE =
  "FitMom Club is here for every stage of motherhood. We bring workouts, nutrition and expert support together, so looking after yourself feels simple.";

const TEAM = [
  { name: "Dr Jananie V", role: "SME - Fitness", image: jananie },
  { name: "Ms Suha Chandramouli", role: "SME - Nutrition", image: suha },
  { name: "Ms Dhanya R", role: "SME - Nutrition", image: dhanya },
];

const OFFSETS = ["md:mt-24", "md:mt-0", "md:mt-40"];

export default function TeamSection({ team = TEAM }) {
  const root = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(root);

    // Desktop only: mobile stays a normal, static section
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      // NOTE: the headline is pinned with CSS `position: sticky` (see markup),
      // not ScrollTrigger `pin`. A JS pin goes stale whenever the page height
      // changes after load (fonts, lazy images, other sections), which caused
      // the headline to vanish and leave a big gap.

      gsap.from("[data-word]", {
        opacity: 0,
        stagger: { each: 0.08, from: "random" },
        ease: "none",
        scrollTrigger: {
          trigger: "[data-stage]",
          start: "top 80%",
          end: "top -40%",
          scrub: 1.5,
          invalidateOnRefresh: true,
        },
      });

      gsap.to("[data-title]", {
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-row]",
          start: "top 90%",
          end: "top 10%",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      // Each card travels at its own speed
      gsap.utils.toArray("[data-member]", root.current).forEach((card, i) => {
        gsap.fromTo(
          card,
          { y: [60, 0, 120][i % 3] },
          {
            // pull the card back from its CSS offset so all three line up
            y: () => -parseFloat(getComputedStyle(card).marginTop),
            ease: "none",
            scrollTrigger: {
              trigger: "[data-row]",
              start: "top bottom",
              end: "top 10%",
              scrub: 1,
              invalidateOnRefresh: true,
            },
          }
        );
      });
    });

    // Re-measure whenever the page layout shifts after load, so trigger
    // positions never go stale while the user sits idle.
    let raf = 0;
    const refresh = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    };

    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    const imgs = Array.from(root.current?.querySelectorAll("img") || []);
    imgs.forEach((img) => {
      if (!img.complete) img.addEventListener("load", refresh, { once: true });
    });

    // Page height changes (lazy images / fonts in other sections) -> refresh.
    // Compare heights so a refresh that doesn't change the height can't loop.
    let lastH = document.documentElement.scrollHeight;
    let timer = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const h = document.documentElement.scrollHeight;
        if (Math.abs(h - lastH) > 2) {
          lastH = h;
          ScrollTrigger.refresh();
        }
      }, 150);
    });
    ro.observe(document.body);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      ro.disconnect();
      window.removeEventListener("load", refresh);
      imgs.forEach((img) => img.removeEventListener("load", refresh));
      mm.revert();
    };
  }, [team]);

  return (
    <section ref={root} aria-label="Our team" className="overflow-x-clip bg-white font-sans text-black">
      <div data-stage className="relative">
        {/* Desktop: sticky, so the photos scroll over the headline without any JS pin */}
        <div data-pin className="relative z-0 flex items-center py-12 md:sticky md:top-0 md:h-[100svh] md:py-0">
          <h2
            data-title
            className="m-0 px-5 md:indent-[18%] text-[6vw] font-bold leading-[1.12] tracking-[-0.04em] md:px-6 md:text-[4.4vw]"
          >
            {HEADLINE.split(" ").map((word, i) => (
              <span key={i} data-word>
                {word}{" "}
              </span>
            ))}
          </h2>
        </div>

        {/* Mobile: vertical stack. Desktop: three centred columns */}
        <ul
          data-row
          className="relative z-20 mx-auto my-0 flex max-w-6xl list-none flex-col gap-4 px-5 pb-12 md:mt-[70svh] md:grid md:grid-cols-3 md:items-start md:gap-6 md:px-6 md:pb-0"
        >
          {team.map((m, i) => (
            <li
              key={m.name}
              data-member
              className={`relative aspect-[3/4] w-full overflow-hidden bg-neutral-200 md:w-auto ${OFFSETS[i % 3]}`}
            >
              {m.image && (
                <img src={m.image} alt={m.name} className="absolute inset-0 h-full w-full object-cover object-top" />
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-16 text-white md:p-4 md:pt-24">
                <h3 className="m-0 text-base font-bold leading-tight tracking-tight lg:text-xl">{m.name}</h3>
                <p className="m-0 mt-1 text-xs lg:text-sm">{m.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}