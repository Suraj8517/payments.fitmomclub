import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import img1 from "../assets/mockup/img1.webp";
import img2 from "../assets/mockup/workout.webp";
import img3 from "../assets/mockup/img1.webp";

gsap.registerPlugin(ScrollTrigger);

const CARD = "rounded-2xl bg-white shadow-[0_12px_32px_rgba(0,0,0,0.10)]";

function Photo({ src, alt, className, from }) {
  return (
    <div data-card={from} className={`${CARD} min-w-0 p-1 md:hidden lg:absolute lg:z-20 lg:block ${className}`}>
      {src ? (
        <img src={src} alt={alt} className="h-28 w-full rounded-xl object-cover sm:h-40 lg:h-36 lg:w-52" />
      ) : (
        <div className="grid h-28 w-full place-items-center rounded-xl bg-neutral-200 px-2 text-xs text-neutral-500 sm:h-40 lg:h-36 lg:w-52">
          {alt}
        </div>
      )}
    </div>
  );
}

export default function FitMomAppSection({
  mockupImage = img1,
  leftImage=img2,
  rightImage=img3,
  onJoin,
}) {
  const root = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia(root);
    const toggleActions = "play none none reverse"; // hides again on scroll up

    mm.add(
      {
        isDesktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        isMobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
      },
      ({ conditions }) => {
        const q = gsap.utils.selector(root);

        // Heading, text and button rise in one after another
        gsap.from(q("[data-intro]"), {
          y: 40,
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: { trigger: root.current, start: "top 75%", toggleActions },
        });

        // Phone slides up
        gsap.from(q("[data-phone]"), {
          y: 140,
          autoAlpha: 0,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: { trigger: q("[data-stage]")[0], start: "top 80%", toggleActions },
        });

        // Gentle idle float on the phone image
        gsap.to(q("[data-float]"), { y: 10, duration: 2.5, ease: "sine.inOut", repeat: -1, yoyo: true });

        // Cards: from the sides on desktop, from below on mobile
        q("[data-card]").forEach((card, i) => {
          const side = card.dataset.card === "left" ? -1 : 1;
          gsap.from(card, {
            x: conditions.isDesktop ? side * 60 : 0,
            y: conditions.isDesktop ? 0 : 30,
            autoAlpha: 0,
            duration: 0.8,
            delay: conditions.isDesktop ? 0.3 + i * 0.15 : 0,
            ease: "power3.out",
            scrollTrigger: {
              trigger: conditions.isDesktop ? q("[data-stage]")[0] : card,
              start: conditions.isDesktop ? "top 70%" : "top 90%",
              toggleActions,
            },
          });
        });

        // Check mark and program tags pop in
        [q("[data-check]"), q("[data-chip]")].forEach((items) => {
          gsap.from(items, {
            scale: 0,
            autoAlpha: 0,
            duration: 0.5,
            stagger: 0.12,
            delay: conditions.isDesktop ? 0.9 : 0.2,
            ease: "back.out(2)",
            scrollTrigger: { trigger: items[0], start: "top 92%", toggleActions },
          });
        });
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="mb-12 w-full overflow-hidden bg-white px-4 pt-12 font-sans text-black sm:px-5 sm:pt-24">
      <div className="mx-auto max-w-6xl text-center">
        <h2 data-intro className="text-[clamp(2rem,9vw,3.75rem)] font-semibold leading-[.9] tracking-tight">
          Advanced Wellness Solutions,
          <span className="block text-neutral-400">Anytime, Anywhere.</span>
        </h2>

        <p data-intro className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-neutral-600 sm:mt-6 sm:text-lg">
          Short, guided workouts made for busy moms. Join live sessions, follow
          programs at your own pace and build strength from home.
        </p>

        {/* wrapper is animated so the button keeps its own hover transition */}
        <div data-intro className="mt-6 sm:mt-8">
          <button
            type="button"
            onClick={onJoin}
            className="w-full max-w-xs rounded-full bg-black px-8 py-4 font-medium text-white transition-colors hover:bg-neutral-800 focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-400 sm:w-auto"
          >
            Join FitMom Club
          </button>
        </div>

        <div className="relative mt-10 sm:mt-14">
          {/* Phone stage */}
          <div data-stage className="relative h-[420px] overflow-hidden sm:h-[500px] lg:overflow-visible">
            <div data-phone className="absolute inset-x-0 top-0 flex justify-center">
              <img
                data-float
                src={mockupImage}
                alt="FitMom Club app home screen"
                className="w-[min(78vw,300px)] max-w-none shrink-0 self-start drop-shadow-2xl sm:w-[390px]"
              />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-32 bg-gradient-to-t from-white via-white/80 to-transparent sm:h-48"
            />
          </div>

          {/* Grid on mobile, floating cards from md up */}
          <div className="mt-4 grid grid-cols-2 gap-3 md:contents">
            <Photo from="left" src={leftImage} alt="Mom exercising at home" className="lg:left-0 lg:top-10" />
            <Photo from="right" src={rightImage} alt="Group fitness class" className="lg:right-0 lg:top-0" />

            <div data-card="right" className={`${CARD} min-w-0 p-3 text-left text-sm sm:p-4 md:absolute md:right-[6%] md:top-40 md:z-20 md:w-52 lg:right-[12%]`}>
              <p className="font-semibold">Next live session</p>
              <p className="text-neutral-500">Tue, 7:00 AM</p>
              <p className="mt-3 inline-block rounded-md bg-yellow-100 px-2 py-1 text-xs font-medium">Spot booked</p>
            </div>

            <div data-card="left" className={`${CARD} flex min-w-0 flex-col items-start gap-2 p-3 text-left text-sm sm:flex-row sm:items-center sm:gap-3 sm:p-4 md:absolute md:bottom-16 md:left-[6%] md:z-20 md:w-64 lg:left-[10%]`}>
              <span data-check aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-black font-bold text-yellow-400">✓</span>
              <div>
                <p className="font-semibold">Workout complete</p>
                <p className="text-neutral-500">Full body, 25 min</p>
              </div>
            </div>

            <div className="col-span-2 mt-3 md:absolute md:bottom-16 md:right-0 md:z-20 md:mt-0 md:text-right">
              <p className="font-medium">Programs inside</p>
              <ul className="mt-3 flex flex-wrap justify-center gap-2 md:max-w-[240px] md:justify-end">
                {["Strength", "Yoga", "Low impact"].map((p) => (
                  <li data-chip key={p} className={`${CARD} px-4 py-2 text-sm text-neutral-600`}>{p}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}