import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import vignesh from "../assets/team/vignesh.png";
import sarvesh from "../assets/team/sarvesh.png";
import pritika from "../assets/team/pritika-team.png";

gsap.registerPlugin(ScrollTrigger);

const HEADLINE =
  "FitMom Club is here for every stage of motherhood. We bring workouts, nutrition and expert support together, so looking after yourself feels simple.";

const TEAM = [
  { name: "Mr. Vignesh Prabakaran", role: "Founder & Chief Business Director", image: vignesh },
  { name: "Mr. Sarvesh Prabakaran", role: "Co Founder & CEO", image: sarvesh },
  { name: "Ms. Pritika Srinivasan", role: "Co-Founder and Chief Evangelist", image: pritika },
];

// Desktop vertical offsets: the middle card leads
const OFFSETS = ["md:mt-24", "md:mt-0", "md:mt-40"];

export default function TeamSection({ team = TEAM }) {
  const root = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(root);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Pin the headline underneath so the photos scroll over it
      ScrollTrigger.create({
        trigger: "[data-pin]",
        start: "top top",
        endTrigger: "[data-row]",
        end: "top 10%",
        pin: true,
        pinSpacing: false,
      });

      // Words appear in scattered order while the headline is pinned
      gsap.from("[data-word]", {
        opacity: 0,
        stagger: { each: 0.08, from: "random" },
        ease: "none",
        scrollTrigger: { trigger: "[data-stage]", start: "top 80%", end: "top -40%", scrub: 1.5 },
      });

      // Headline fades as the cards slide over it
      gsap.to("[data-title]", {
        autoAlpha: 0, // fully hidden once the photos line up
        ease: "none",
        scrollTrigger: { trigger: "[data-row]", start: "top 90%", end: "top 10%", scrub: true },
      });
    });

    // Desktop only: each card travels at its own speed
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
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

    return () => mm.revert();
  }, [team]);

  return (
    <section ref={root} aria-label="Our team" className="overflow-x-clip bg-white pb-14 font-sans text-black md:pb-24">
      <div data-stage className="relative">
        <div data-pin className="relative z-0 flex h-[100svh] items-center">
          <h2
            data-title
            className="m-0 px-5 indent-[18%] text-[8vw] font-bold leading-[1.12] tracking-[-0.04em] md:px-6 md:text-[4.4vw]"
          >
            {HEADLINE.split(" ").map((word, i) => (
              <span key={i} data-word>
                {word}{" "}
              </span>
            ))}
          </h2>
        </div>

        {/* Mobile: swipeable row. Desktop: three smaller, centred columns */}
        <ul
          data-row
          className="relative z-20 mx-auto mb-0 mt-[70svh] flex max-w-6xl list-none snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 md:grid md:grid-cols-3 md:items-start md:gap-6 md:overflow-visible md:px-6"
        >
          {team.map((m, i) => (
            <li
              key={m.name}
              data-member
              className={`relative aspect-[3/4] w-[70%] shrink-0 snap-start overflow-hidden bg-neutral-200 sm:w-[45%] md:w-auto ${OFFSETS[i % 3]}`}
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