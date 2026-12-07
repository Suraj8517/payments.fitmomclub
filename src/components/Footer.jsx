import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocation, useNavigate } from "react-router-dom";

gsap.registerPlugin(ScrollTrigger);

const EMAIL = "care@fitmomclub.co";
const SOCIAL = [
  { label: "Instagram", href: "https://www.instagram.com/fitmomclub.co/" },
  { label: "YouTube", href: "https://www.youtube.com/channel/UCD1g7ji_oZieKaeU3vMvoQw" },
  { label: "Facebook", href: "https://www.facebook.com/Fitmomclub.co" }
];
const NAV = ["Programs", "Testimonials"];

const TIGHT = { fontFamily: '"Inter Tight", Inter, system-ui, sans-serif' };
const FOCUS = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-black";
const BIG_LINK = `block w-fit text-[clamp(1.4rem,6vw,1.9rem)] font-extrabold leading-[1.55] tracking-[-0.03em] hover:opacity-60 lg:text-[clamp(1.5rem,2.1vw,3rem)] ${FOCUS}`;
const LABEL = "m-0 mb-5 text-[12px] font-semibold uppercase tracking-[0.02em] text-[#999] md:text-[13px] lg:mb-[2.6vw]";

const SLICES = 6; // number of horizontal strips in the wordmark

// progress 0 = hidden, 0.5 = striped (like the reference), 1 = fully visible
const sliceMask = (progress) => {
  if (progress >= 0.999) return "none";
  const size = 100 / SLICES;
  const stops = Array.from({ length: SLICES }, (_, i) => {
    const fill = gsap.utils.clamp(0, 1, progress * 2 - i / SLICES);
    const start = i * size;
    const cut = start + fill * size;
    return `#000 ${start}% ${cut}%, transparent ${cut}% ${start + size}%`;
  });
  return `linear-gradient(to bottom, ${stops.join(", ")})`;
};

const smooth = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

export default function Footer() {
  const root = useRef(null);
  const word = useRef(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = word.current;
    const state = { p: 0 };
    const paint = () => {
      const mask = sliceMask(state.p);
      el.style.maskImage = mask;
      el.style.webkitMaskImage = mask;
    };
    paint();

    const ctx = gsap.context(() => {
      gsap.to(state, {
        p: 1,
        ease: "none",
        onUpdate: paint,
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: "clamp(top 15%)", // longer scroll distance = slower reveal
          scrub: 1.5, // higher = softer, slower catch-up (both directions)
          invalidateOnRefresh: true,
        },
      });
    }, root);

    return () => {
      ctx.revert();
      el.style.maskImage = "";
      el.style.webkitMaskImage = "";
    };
  }, []);

  const goTo = (e, id) => {
    e.preventDefault();
    if (pathname === "/") document.getElementById(id)?.scrollIntoView({ behavior: smooth(), block: "start" });
    else navigate(`/#${id}`); // from the thank-you or 404 page
  };

  return (
    <footer ref={root} className="bg-white px-5 pb-6 pt-16 font-sans text-black md:px-8 md:pb-8 md:pt-20 lg:px-[2.6vw] lg:pb-[1.6vw] lg:pt-[5vw]">
      {/* giant wordmark */}
      <div aria-hidden="true">
        <div
          ref={word}
          style={TIGHT}
          className="whitespace-nowrap pb-[0.06em] text-[clamp(3rem,13.4vw,30rem)] font-black leading-[0.9] tracking-[-0.055em]"
        >
          Fit Mom Club
        </div>
      </div>
      <span className="sr-only">Fit Mom Club</span>

      {/* lower row: intro on the left, two link columns on the right */}
      <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-12 lg:mt-[6vw] lg:grid-cols-4">
        <div className="col-span-2">
          <p className="m-0 max-w-[26rem] text-[15px] leading-[1.6] text-[#444] md:text-[16px] lg:text-[clamp(15px,1.15vw,20px)]">
            Fit Mom Club offers safe, simple and short workouts for every stage of motherhood, from pregnancy to life after delivery.
          </p>
          <a href={`mailto:${EMAIL}`} className={`mt-5 inline-block text-[14px] font-semibold underline hover:opacity-60 md:text-[15px] ${FOCUS}`}>
            {EMAIL}
          </a>
        </div>

        <nav aria-label="Social">
          <p className={LABEL}>Social</p>
          {SOCIAL.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer" style={TIGHT} className={BIG_LINK}>
              {s.label}
            </a>
          ))}
        </nav>

        <nav aria-label="Explore">
          <p className={LABEL}>Explore</p>
          {NAV.map((n) => {
            const id = n.toLowerCase();
            return (
              <a key={n} href={`/#${id}`} onClick={(e) => goTo(e, id)} style={TIGHT} className={BIG_LINK}>
                {n}
              </a>
            );
          })}
        </nav>
      </div>

      {/* bottom bar */}
      <div className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-5 text-[12px] md:text-[13px] lg:mt-[5vw]">
        <p className="m-0 text-[#777]">&copy; {new Date().getFullYear()} Fit Mom Club. All rights reserved.</p>
        <button onClick={() => window.scrollTo({ top: 0, behavior: smooth() })} className={`font-semibold hover:opacity-60 ${FOCUS}`}>
          Back to top &uarr;
        </button>
      </div>
    </footer>
  );
}