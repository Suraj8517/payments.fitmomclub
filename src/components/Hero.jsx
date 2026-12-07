import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import top from "../assets/hero/top.webp";
import img1 from "../assets/hero/img1.webp";
import img2 from "../assets/hero/img2.webp";
import img3 from "../assets/hero/img3.webp";

gsap.registerPlugin(ScrollTrigger);

const CARDS = [
  { src: img1, bg: "#14110d", rot: -21, spread: -6 },
  { src: img2, bg: "#f2d64b", rot: -13, spread: -5 },
  { src: img3, bg: "#fde98a", rot: -9, spread: -4 },
  { src: top, bg: "#ff8a00", rot: 5, spread: 4 },
];

export default function Hero() {
  const root = useRef(null);
  const cardRefs = useRef([]);
  const ready = useRef(false); // true only when cards are resting in place

  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let introDone = false;
    let st;

    // Cards rise from the bottom to their final position (used for intro + re-entry)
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

    // Cards move up and out of the screen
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

    const ctx = gsap.context(() => {
      // Intro: text rises in, then cards
      const tl = gsap.timeline({
        delay: reduce ? 0 : 0.5,
        defaults: { duration: reduce ? 0.01 : 1.2, ease: "power4.out" },
        onComplete: () => {
          introDone = true;
          // if user already scrolled away while intro played, send cards out
          if (st && st.scroll() > st.start) exitCards();
          else ready.current = true;
        },
      });

      tl.fromTo(
        "[data-intro]",
        { y: 80, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, stagger: 0.12 }
      ).add(enterCards, 0);

      // Scroll: leave hero -> cards go out, return to hero -> cards re-enter
      st = ScrollTrigger.create({
        trigger: root.current,
        start: "top -60", // after ~60px of scroll
        onEnter: () => introDone && exitCards(),
        onLeaveBack: () => introDone && enterCards(),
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

  return (
    <section
      ref={root}
      className="relative flex min-h-svh flex-col justify-between overflow-hidden bg-white px-5 pb-0 pt-5 font-sans text-black md:px-[50px] md:pt-[40px]"
    >
      {/* Top: description + button */}
      <header className="relative z-20 pt-11 md:pt-0">
        <p
          data-intro
          className="invisible max-w-[22rem] text-[1.05rem] font-normal leading-[1.45] tracking-tight md:max-w-[22rem] md:text-[1.2rem] md:leading-[1.2]"
        >
          <strong className="font-extrabold">Your Health. Your Goals. Your Journey.</strong><br/>Expert-led nutrition and fitness programs designed for women at every stage of life.
        </p>

        <a
          data-intro
          href="#programs"
          className="invisible mt-5 inline-flex items-center justify-center rounded-full bg-black px-6 py-3 text-[0.85rem] font-semibold tracking-tight text-white transition-colors hover:bg-[#222] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-black md:mt-6 md:px-7 md:py-3.5 md:text-base"
        >
          Explore programs
        </a>
      </header>

      {/* Image stack */}
      <div className="pt-4 pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
        <div
          className="pointer-events-auto relative aspect-[3/4] w-[50vw] max-w-[380px] md:w-[24vw]"
          onPointerEnter={() => fan(true)}
          onPointerLeave={() => fan(false)}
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

        {/* Two lines on mobile, one line from md up */}
        <h1 className="mb-[1.2vw] flex select-none flex-col whitespace-nowrap text-[20vw] font-black leading-[0.78] tracking-[-0.055em] md:mb-[.5vw] md:flex-row md:gap-[0.22em] md:text-[14.4vw]">
          <span>Fitmom</span>
          <span className="flex items-start">
            Club
          </span>
        </h1>
      </div>
    </section>
  );
}