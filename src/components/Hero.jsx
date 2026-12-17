import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import top from "../assets/hero/top.webp";
import img1 from "../assets/hero/img1.webp";
import img2 from "../assets/hero/img2.webp";
import img3 from "../assets/hero/img3.webp";
import img4 from "../assets/vmax.svg";
gsap.registerPlugin(ScrollTrigger);
// Stops the iOS Safari toolbar collapse/expand from triggering constant refreshes
ScrollTrigger.config({ ignoreMobileResize: true });

const CARDS = [
  { src: img1, bg: "#14110d", rot: -21, spread: -6 },
  { src: img2, bg: "#f2d64b", rot: -13, spread: -5 },
  { src: img3, bg: "#fde98a", rot: -9, spread: -4 },
  { src: top, bg: "#ff8a00", rot: 5, spread: 4 },
];

export default function Hero() {
  const root = useRef(null);
  const cardRefs = useRef([]);
  const stripRef = useRef(null); // sticky mobile CTA
  const ready = useRef(false); // true only when cards are resting in place

  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let introDone = false;
    let st;

    const scrolledAway = () => st && st.scroll() > st.start;

    const enterCards = () => {
      gsap.killTweensOf(cardRefs.current);
      ready.current = false;
      return gsap.fromTo(
        cardRefs.current,
        {
          y: () => window.innerHeight,
          rotation: (i) => CARDS[i].rot + 25,
          autoAlpha: 0,
        },
        {
          y: 0,
          rotation: (i) => CARDS[i].rot,
          autoAlpha: 1,
          duration: reduce ? 0.01 : 1.4,
          stagger: 0.1,
          ease: "power4.out",
          overwrite: true,
          onComplete: () => (ready.current = true),
        }
      );
    };

    const exitCards = () => {
      gsap.killTweensOf(cardRefs.current);
      ready.current = false;
      gsap.to(cardRefs.current, {
        y: () => -window.innerHeight * 1.2,
        rotation: (i) => CARDS[i].rot - 15,
        duration: reduce ? 0.01 : 0.9,
        stagger: 0.06,
        ease: "power3.in",
        overwrite: true,
      });
    };

    const showStrip = () =>
      gsap.to(stripRef.current, {
        yPercent: 0,
        autoAlpha: 1,
        duration: reduce ? 0.01 : 0.6,
        ease: "power3.out",
        overwrite: true,
      });

    const hideStrip = () =>
      gsap.to(stripRef.current, {
        yPercent: 100,
        autoAlpha: 0,
        duration: reduce ? 0.01 : 0.4,
        ease: "power3.in",
        overwrite: true,
      });

    const ctx = gsap.context(() => {
      // Hidden via GSAP (not CSS) so everything still shows if JS fails
      gsap.set(stripRef.current, { yPercent: 100, autoAlpha: 0 });
      gsap.set(cardRefs.current, { autoAlpha: 0 });

      const tl = gsap.timeline({
        delay: reduce ? 0 : 0.5,
        defaults: { duration: reduce ? 0.01 : 1.2, ease: "power4.out" },
        onComplete: () => {
          introDone = true;
          if (scrolledAway()) exitCards();
          else ready.current = true;
        },
      });

      tl.fromTo(
        "[data-intro]",
        { y: 80, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, stagger: 0.12 }
      )
        .add(enterCards, 0)
        .add(() => {
          if (!scrolledAway()) showStrip();
        }, 0.6);

      st = ScrollTrigger.create({
        trigger: root.current,
        start: "top -60",
        onEnter: () => {
          hideStrip();
          if (introDone) exitCards();
        },
        onLeaveBack: () => {
          showStrip();
          if (introDone) enterCards();
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  const fan = (out) => {
    if (!ready.current) return;
    gsap.to(cardRefs.current, {
      rotation: (i) => CARDS[i].rot + (out ? CARDS[i].spread : 0),
      duration: 0.8,
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  // Jump to the first plan card inside the pinned, horizontally scrolling Plans section
  const goToFirstProgram = (e) => {
    e.preventDefault();
    const sec = document.getElementById("programs");
    const slide = sec?.querySelectorAll("[data-slide]")[1]; // 0 = intro, 1 = first plan
    const pin =
      ScrollTrigger.getById("plans-pin") ||
      ScrollTrigger.getAll().find((t) => t.pin && t.trigger === sec);

    if (!sec) return;
    if (!pin || !slide) {
      sec.scrollIntoView({ behavior: "smooth", block: "start" });
      // swipe layout (phones): also slide the carousel to the first plan
      if (slide) {
        const t = slide.parentElement;
        t.scrollTo({ left: slide.offsetLeft - (t.clientWidth - slide.offsetWidth) / 2, behavior: "smooth" });
      }
      return;
    }

    const track = slide.parentElement;
    const d = Math.max(1, track.scrollWidth - window.innerWidth);
    const x = Math.min(
      d,
      Math.max(0, slide.offsetLeft + slide.offsetWidth / 2 - window.innerWidth / 2)
    );
    const targetY = pin.start + (x / d) * (pin.end - pin.start);

    // If you use Lenis, expose it as window.lenis and it will be used here
    if (window.lenis) window.lenis.scrollTo(targetY);
    else window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  return (
    <>
      <section
        ref={root}
        className="relative flex min-h-svh flex-col justify-between overflow-hidden bg-white px-5 pb-[7rem] pt-5 font-sans text-black md:px-[50px] md:pb-0 md:pt-[40px]"
      >
        {/* Top: description + button */}
        <header className="relative z-20 pt-11 md:pt-0">
          <p
            data-intro
            className="max-w-[22rem] text-[1.05rem] font-normal leading-[1.45] tracking-tight md:max-w-[22rem] md:text-[1.2rem] md:leading-[1.2]"
          >
            <strong className="font-extrabold">
              Your Health. Your Goals. Your Journey.
            </strong>
            <br />
            Expert-led nutrition and fitness programs designed for women at every
            stage of life.
          </p>

          <a
            data-intro
            href="#programs"
            className="mt-5 inline-flex items-center justify-center rounded-full bg-black px-6 py-3 text-[0.85rem] font-semibold tracking-tight text-white transition-colors hover:bg-[#222] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-black md:mt-6 md:px-7 md:py-3.5 md:text-base"
          >
            Explore programs
          </a>
        </header>

        {/* Image stack */}
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center pt-4">
          <div
            className="pointer-events-auto relative aspect-[3/4] w-[50vw] sm:w-[70vw] max-w-[380px] sm:max-w-[480px] md:w-[24vw]"
            onPointerEnter={(e) => e.pointerType === "mouse" && fan(true)}
            onPointerLeave={(e) => e.pointerType === "mouse" && fan(false)}
          >
            {CARDS.map((c, i) => (
              <img
                key={i}
                ref={(el) => (cardRefs.current[i] = el)}
                src={c.src}
                alt=""
                draggable={false}
                style={{ backgroundColor: c.bg }}
                className="invisible absolute inset-0 h-full w-full select-none object-cover will-change-transform"
              />
            ))}
          </div>
        </div>

        {/* Bottom: tagline + wordmark */}
        <div className="relative z-0">
          <div className="mb-4 flex items-end justify-between font-extrabold md:mb-[1.5vw]">
            <span className="text-[12px] tracking-tight md:text-[1rem]">
              Personalised Diet Plans • Guided Workouts • Expert Support
            </span>
          </div>

          <h1 className="mb-[1.2vw] hidden select-none flex-col whitespace-nowrap text-[20vw] font-black leading-[0.78] tracking-[-0.055em] md:mb-[.5vw] md:flex md:flex-row md:gap-[0.22em] md:text-[14.4vw]">
            <span>FitMom</span>
            <span className="flex items-start">Club</span>
          </h1>
          <h1 className="mb-[1.2vw] flex select-none flex-col whitespace-nowrap text-[12vw] font-black leading-[0.78] tracking-[-0.055em] md:hidden">
            <span>FitMom Club</span>
          </h1>
        </div>
      </section>

      {/* Mobile sticky buy strip, portaled to <body> so overflow/transform
          ancestors can't clip it or break position: fixed on iOS Safari */}
      {createPortal(
        <div
          ref={stripRef}
          className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 md:hidden"
          style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 0.75rem)" }}
        >
          <div className="pointer-events-auto relative isolate flex items-center justify-between gap-4 overflow-hidden rounded-[26px] bg-gradient-to-b from-[#fff1b0] to-[#fde98a] py-3 pl-5 pr-3 shadow-[0_20px_45px_-12px_rgba(120,80,0,0.45)] ring-1 ring-[#14110d]/10">
            <div className="pointer-events-none absolute -right-14 -top-20 h-48 w-48 bg-[radial-gradient(closest-side,rgba(255,138,0,0.28),transparent)]" />
            <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent" />

            <div className="relative min-w-0 leading-none">
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-[#14110d]/55">
                FitMom Club
              </p>
              <p className="mt-1.5 truncate text-[1.05rem] font-extrabold tracking-tight text-[#14110d]">
                Start your journey
              </p>
            </div>

            <a
              href="#programs"
              onClick={goToFirstProgram}
              className="group relative flex shrink-0 items-center gap-2 rounded-full bg-[#14110d] py-3 pl-5 pr-3 text-[0.9rem] font-extrabold tracking-tight text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_8px_20px_-6px_rgba(20,17,13,0.6)] transition-transform duration-200 active:scale-[0.96]"
            >
              Buy Program
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ff8a00] text-[#14110d] transition-transform duration-200 group-active:translate-x-0.5">
                <svg
                  viewBox="0 0 24 24"
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </a>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}