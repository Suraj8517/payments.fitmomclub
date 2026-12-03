import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocation, useNavigate } from "react-router-dom";

gsap.registerPlugin(ScrollTrigger);

// ---- edit these ----
const EMAIL = "care@fitmomclub.co";
const SOCIAL = [
  { label: "Instagram", href: "https://www.instagram.com/fitmomclub.co/" },
  { label: "YouTube", href: "https://www.youtube.com/channel/UCD1g7ji_oZieKaeU3vMvoQw" },
  { label: "YouTube", href: "https://www.youtube.com/channel/UCD1g7ji_oZieKaeU3vMvoQw" }
];
// same links as the header; each scrolls to <section id="programs"> etc.
const NAV = ["Programs", "Testimonials"];

const TIGHT = { fontFamily: '"Inter Tight", Inter, system-ui, sans-serif' };
const FOCUS = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-black";
const BIG_LINK = `block w-fit text-[clamp(1.4rem,6vw,1.9rem)] font-extrabold leading-[1.55] tracking-[-0.03em] hover:opacity-60 lg:text-[clamp(1.5rem,2.1vw,3rem)] ${FOCUS}`;
const LABEL = "m-0 mb-5 text-[12px] font-semibold uppercase tracking-[0.02em] text-[#999] md:text-[13px] lg:mb-[2.6vw]";

const smooth = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

export default function Footer() {
  const root = useRef(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-word]",
        { yPercent: 105 },
        { yPercent: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 80%" } }
      );
    }, root);
    return () => ctx.revert();
  }, []);

  const goTo = (e, id) => {
    e.preventDefault();
    if (pathname === "/") document.getElementById(id)?.scrollIntoView({ behavior: smooth(), block: "start" });
    else navigate(`/#${id}`); // from the thank-you or 404 page
  };

  return (
    <footer ref={root} className="bg-white px-5 pb-6 pt-16 font-sans text-black md:px-8 md:pb-8 md:pt-20 lg:px-[2.6vw] lg:pb-[1.6vw] lg:pt-[5vw]">
      {/* giant wordmark */}
      <div className="overflow-hidden" aria-hidden="true">
        <div
          data-word
          style={TIGHT}
          className="whitespace-nowrap pb-[0.06em] text-[clamp(3rem,13.4vw,30rem)] font-black leading-[0.9] tracking-[-0.055em] will-change-transform"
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