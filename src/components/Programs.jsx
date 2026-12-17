import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { defaultPlans } from "./Plans";
import { useNavigate } from "react-router-dom";
import useReturnToPlan from "./useReturnToPlan";
gsap.registerPlugin(ScrollTrigger);

// Ignore the show/hide of the mobile URL bar so it never triggers a refresh mid-scroll
ScrollTrigger.config({ ignoreMobileResize: true });

const css = `
@keyframes px-spin{to{transform:rotate(360deg)}}
@keyframes px-nudge{50%{transform:translateX(8px)}}
.px-scroll{scrollbar-width:thin;scrollbar-color:currentColor transparent}
.px-track{scrollbar-width:none}.px-track::-webkit-scrollbar{display:none}
.px-root button,.px-root a{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
`;

const ICONS = {
  Check: "M20 6 9 17l-5-5",
  Arrow: "M5 12h14M13 6l6 6-6 6",
  Back: "M19 12H5M11 6l-6 6 6 6",
  DownArrow: "M12 5v14M6 13l6 6 6-6"
};
const Icon = ({ name, className = "h-full w-full" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
);

const FOCUS = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-black";
const HEAD = "font-black leading-[0.9] tracking-[-0.05em] text-balance";

function PlanCard({ plan, index, k, flat, onChoose, count }) {
  const [months, setMonths] = useState("12");
  const [open, setOpen] = useState(false);
  const shown = open ? plan.features : plan.features.slice(0, 4);

  return (
    <div className={"flex flex-none justify-center " + (flat ? "w-full snap-center snap-always px-4 md:w-auto md:px-0" : "w-screen md:w-auto")} data-card data-slide>
      <div className={flat ? "w-full md:w-auto" : undefined} style={flat ? undefined : { zoom: k, "--k": k }}>
        <article
          aria-label={plan.name}
          className={`group flex flex-col gap-3 md:flex-row md:items-center md:gap-11 ${
            flat ? "mx-auto w-full max-w-[640px] md:w-[min(91vw,950px)] md:max-w-none" : "w-[calc((100vw-32px)/var(--k))] md:w-[min(91vw,950px)]"
          }`}
        >
          {/* poster */}
          <div
            style={{ background: plan.bg, "--r": index % 2 ? "2.2deg" : "-2.2deg" }}
            className="relative isolate flex aspect-[3/2] w-full flex-none rotate-[var(--r)] flex-col justify-between overflow-hidden p-3 text-white shadow-[0_18px_36px_-18px_rgba(0,0,0,0.5)] transition-transform duration-500 ease-out group-hover:rotate-0 group-focus-within:rotate-0 motion-reduce:transition-none md:aspect-[3/4] md:w-[390px] md:p-7 md:shadow-none"
          >
            {plan.img && (
              <picture>
                {plan.mobimg && <source media="(max-width: 767px)" srcSet={plan.mobimg} />}
                <img
                  src={plan.img}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="absolute inset-0 -z-10 h-full w-full object-cover md:object-center object-top"
                />
              </picture>
            )}
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/5 to-black/35" />

            {/* mobile: plan tag sits on the poster as a chip (saves vertical space below) */}
            <span className="relative self-start bg-white px-2.5 py-1 text-[11px] font-extrabold uppercase leading-none tracking-wide text-black md:hidden">
              {plan.tag}
            </span>
          </div>

          {/* details */}
          <div className="min-w-0 flex-1">
            <p className="hidden text-[15px] font-semibold tracking-normal text-neutral-500 md:block">{plan.tag}</p>
            <h3 className="text-[clamp(1.5rem,6.5vw,1.8rem)] font-black leading-[1] tracking-[-0.045em] text-balance md:mt-1 md:text-[clamp(2.6rem,4vw,4rem)] md:tracking-[-0.05em]">{plan.name}</h3>
            <p className="mt-1 text-[14px] font-medium leading-snug text-neutral-700 md:mt-2 md:text-[1.05rem] md:text-neutral-800">For {plan.for.toLowerCase()}</p>

            {/* plan length: segmented control on mobile, underline tabs on desktop */}
            <div
              className="mt-3 grid grid-cols-3 border-2 border-black md:mt-4 md:flex md:gap-5 md:border-0"
              role="group"
              aria-label={`${plan.name} plan length`}
            >
              {["6", "9", "12"].map((m) => (
                <button
                  key={m}
                  aria-pressed={months === m}
                  onClick={() => setMonths(m)}
                  className={`min-h-[36px] border-black text-[13px] font-extrabold tracking-tight transition-colors first:border-l-0 [&:not(:first-child)]:border-l-2 md:min-h-0 md:border-b-2 md:border-l-0 md:[&:not(:first-child)]:border-l-0 md:pb-1 md:text-[16px] md:transition-opacity ${FOCUS} ${
                    months === m
                      ? "bg-black text-white md:bg-transparent md:text-black"
                      : "bg-transparent text-black/70 md:border-transparent md:text-black md:opacity-45 md:hover:opacity-70"
                  }`}
                >
                  {m} months
                </button>
              ))}
            </div>

            <ul className={"mt-2 text-[13px] font-medium leading-[1.35] md:mt-4 md:text-[1rem] md:leading-snug " + (open ? "px-scroll max-h-[220px] overflow-y-auto overscroll-contain pr-2 md:max-h-[260px]" : "")}>
              {shown.map((f) => (
                <li key={f} className="flex items-start gap-2.5 border-t border-black/15 py-2 md:block md:py-[11px]">
                  <span className="mt-[1px] flex h-[16px] w-[16px] flex-none items-center justify-center rounded-full bg-black text-white md:hidden">
                    <Icon name="Check" className="h-[9px] w-[9px]" />
                  </span>
                  <span className="min-w-0">{f}</span>
                </li>
              ))}
            </ul>

            {plan.features.length > 4 && (
              <button
                className={`mt-0.5 inline-flex min-h-[36px] items-center gap-1.5 text-[13px] font-extrabold underline underline-offset-[3px] md:mt-1 md:min-h-0 md:text-[16px] ${FOCUS}`}
                aria-expanded={open}
                onClick={() => setOpen(!open)}
              >
                {open ? "Show less" : `Show all ${plan.features.length} inclusions`}
                <Icon name="DownArrow" className={`h-4 w-4 transition-transform duration-200 md:hidden ${open ? "rotate-180" : ""}`} />
              </button>
            )}

            <button
              onClick={() => onChoose(plan.name, months)}
              className={`mt-2 flex h-11 w-full items-center justify-between bg-black px-4 text-[13px] font-extrabold uppercase tracking-tight text-white shadow-[0_12px_24px_-12px_rgba(0,0,0,0.6)] transition duration-150 hover:opacity-80 active:scale-[0.98] active:opacity-80 md:mt-[22px] md:h-[60px] md:w-fit md:min-w-[290px] md:gap-10 md:px-5 md:shadow-none md:active:scale-100 md:text-[17px] ${FOCUS}`}
            >
              Choose Program
              <span className="block h-[18px] w-[18px] md:h-[22px] md:w-[22px]"><Icon name="Arrow" /></span>
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}

const Q_REDUCED = "(prefers-reduced-motion: reduce)";
const Q_MOBILE = "(max-width: 767px)";
const Q_SHORT = "(max-height: 520px) and (orientation: landscape)"; // phones on their side
const matches = (q) => typeof window !== "undefined" && window.matchMedia(q).matches;

export default function Plans({
  plans = defaultPlans,
  headline = ["Pick the plan", "that fits where", "you are today"],
  sticker = "Weight management + body toning",
  lede = "Plans for pregnancy, life after birth and everyday goals, plus a body toning program. Every plan runs for 6, 9 or 12 months.",
  help = { href: "#contact", label: "Talk to us" },
}) {
  const sec = useRef(null), track = useRef(null), st = useRef(null);
  const lastW = useRef(0);
  const [k, setK] = useState(1);
  const [reduced, setReduced] = useState(() => matches(Q_REDUCED));
  const [isMobile, setIsMobile] = useState(() => matches(Q_MOBILE));
  const [short, setShort] = useState(() => matches(Q_SHORT));
  const [active, setActive] = useState(0);
  const total = plans.length + 2; // intro + plans + outro
  // Phones (and reduced-motion users) get a native swipe carousel instead of the
  // pinned, scroll-jacked track: pinning + CSS zoom + snap is what iOS Safari chokes on.
  const flat = reduced || isMobile || short;

  useEffect(() => {
    const mq = (q, set) => {
      const m = window.matchMedia(q);
      const f = () => set(m.matches);
      f(); m.addEventListener("change", f);
      return () => m.removeEventListener("change", f);
    };
    const a = mq(Q_REDUCED, setReduced);
    const b = mq(Q_MOBILE, setIsMobile);
    const c = mq(Q_SHORT, setShort);
    return () => { a(); b(); c(); };
  }, []);

  useEffect(() => {
    const calc = () => {
      if (flat) return setK(1);
      if (isMobile) {
        const h = sec.current?.clientHeight || window.innerHeight;
        const next = Math.max(0.5, Math.min(0.9, (h - 150) / 820));
        setK((prev) => (Math.abs(prev - next) < 0.01 ? prev : next));
      } else {
        const next = Math.max(0.7, Math.min(1.35, (innerHeight - 110) / 700));
        setK((prev) => (Math.abs(prev - next) < 0.01 ? prev : next));
      }
    };
    calc();
    lastW.current = window.innerWidth;
    const onResize = () => {
      if (isMobile && window.innerWidth === lastW.current) return;
      lastW.current = window.innerWidth;
      calc();
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [flat, isMobile]);

  // vertical scroll -> horizontal movement (NOT rebuilt when k changes)
  useLayoutEffect(() => {
    if (flat) return;
    const ctx = gsap.context(() => {
      const dist = () => Math.max(0, track.current.scrollWidth - window.innerWidth);
      const factor = isMobile ? 2 : 1; // mobile: a longer scroll per card
      st.current = ScrollTrigger.create({
        id: "plans-pin", // lets Hero.jsx find this trigger
        trigger: sec.current,
        start: "top top",
        end: () => "+=" + dist() * factor,
        pin: true,
        anticipatePin: 1,
        scrub: isMobile ? 0.5 : true,
        fastScrollEnd: isMobile,
        invalidateOnRefresh: true,
        animation: gsap.to(track.current, { x: () => -dist(), ease: "none" }),
        snap: isMobile
          ? {
              snapTo: 1 / (total - 1),
              directional: true,
              inertia: false,
              duration: { min: 0.15, max: 0.45 },
              delay: 0.1,
              ease: "power1.out",
            }
          : undefined,
        onUpdate: (self) => setActive(Math.round(self.progress * (total - 1))),
      });
    }, sec);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => ctx.revert();
  }, [flat, isMobile, plans, total]);

  // when the card scale changes, just refresh measurements (don't recreate the trigger)
  useEffect(() => {
    if (flat) return;
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [k, flat]);

  const slides = () => Array.from(track.current?.querySelectorAll("[data-slide]") || []);

  const goToSlide = (i) => {
    const s = slides()[i];
    if (!s) return;
    if (flat) {
      const t = track.current;
      t.scrollTo({ left: s.offsetLeft - (t.clientWidth - s.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
      return;
    }
    const d = Math.max(1, track.current.scrollWidth - window.innerWidth);
    const x = Math.min(d, Math.max(0, s.offsetLeft + s.offsetWidth / 2 - window.innerWidth / 2));
    const { start, end } = st.current;
    window.scrollTo({ top: start + (x / d) * (end - start), behavior: "smooth" });
  };

  // keyboard focus on an off-screen card brings it into view
  const onFocus = (e) => {
    if (flat || !e.target.matches?.(":focus-visible")) return;
    const i = slides().findIndex((s) => s.contains(e.target));
    const r = slides()[i]?.getBoundingClientRect();
    if (r && (r.left < 0 || r.right > innerWidth)) goToSlide(i);
  };

  // swipe row (reduced motion): track which slide is centred
  const onTrackScroll = () => {
    if (!flat) return;
    const t = track.current.getBoundingClientRect();
    const mid = t.left + t.width / 2;
    let best = 0, bd = Infinity;
    slides().forEach((s, i) => {
      const r = s.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - mid);
      if (d < bd) { bd = d; best = i; }
    });
    setActive(best);
  };
const remember = useReturnToPlan({ sec, track, st, flat });
const navigate = useNavigate();
const onChoose = (plan, months) => {
  remember(plan);
  navigate(`/enroll?${new URLSearchParams({ plan, months })}`);
};
  const ctrl = `flex h-10 w-10 flex-none items-center justify-center bg-black text-white transition duration-150 active:scale-95 active:opacity-80 disabled:opacity-30 disabled:active:scale-100 ${FOCUS}`;

  return (
    <section
      id="programs"
      ref={sec}
      aria-label="Plans"
      className={`px-root relative bg-white font-sans text-black antialiased ${flat ? "py-8 md:py-14" : "h-svh overflow-hidden"}`}
    >
      <style>{css}</style>
      <div className={"flex flex-col " + (flat ? "" : "h-full")}>
        <div className="relative min-h-0 flex-1">
          <div
            ref={track}
            onFocus={onFocus}
            onScroll={onTrackScroll}
            className={"relative flex items-center " +
              (flat
                ? "px-track snap-x snap-mandatory gap-0 overflow-x-auto overscroll-x-contain px-0 py-3 md:gap-12 md:px-[6vw] md:py-6"
                : "h-full w-max gap-0 will-change-transform md:gap-[clamp(28px,3vw,56px)] md:px-[clamp(20px,6vw,110px)]")}
          >
            {/* intro */}
            <div data-slide className={"flex flex-none items-center " + (flat ? "min-h-[320px] w-full snap-center snap-always px-4 md:min-h-[420px] md:w-max md:px-0" : "w-screen px-5 md:w-max md:px-0")}>
              <div className="relative w-max max-w-full py-2" style={flat ? undefined : { zoom: k, "--k": k }}>
                <p className="mb-4 inline-block -rotate-3 bg-black px-3 py-1.5 text-[clamp(11px,3.2vw,13px)] font-extrabold uppercase leading-tight tracking-tight text-white shadow-[0_10px_20px_-10px_rgba(0,0,0,0.5)] md:mb-5 md:px-4 md:py-2 md:text-[clamp(14px,1.2vw,20px)] md:shadow-none">{sticker}</p>
                <h2 className={`${HEAD} m-0 text-[clamp(1.8rem,8.5vw,3rem)] md:whitespace-nowrap md:text-[clamp(2.5rem,7.5vw,6.8rem)] md:leading-[0.88] md:tracking-[-0.055em]`}>
                  {headline.map((l) => <span key={l} className="block">{l}</span>)}
                </h2>
                <p className="mt-4 max-w-[calc((100vw-40px)/var(--k,1))] text-[clamp(13px,3.6vw,15px)] font-medium leading-[1.45] text-neutral-700 md:mt-6 md:max-w-[580px] md:text-[clamp(18px,1.55vw,24px)] md:leading-snug md:text-black">{lede}</p>
                <span className="mt-5 inline-flex items-center gap-2 border-2 border-black px-3 py-2 text-[13px] font-extrabold uppercase tracking-tight md:mt-6 md:gap-3 md:border-0 md:p-0 md:text-[16px]" aria-hidden="true">
                  {isMobile || reduced ? "scroll" : "Keep scrolling"}
<Icon
  name={isMobile || reduced ? "Arrow" : "DownArrow"}
  className="h-5 w-5 md:h-7 md:w-7 animate-[px-nudge_1.6s_ease-in-out_infinite] motion-reduce:animate-none"
/>                </span>
              </div>
            </div>

            {plans.map((p, i) => <PlanCard key={p.name} plan={p} index={i} k={k} flat={flat} onChoose={onChoose} count={plans.length} />)}

            {/* outro */}
            <div data-slide className={"flex-none " + (flat ? "flex min-h-[240px] w-full snap-center snap-always flex-col justify-center px-4 md:min-h-[320px] md:px-0 md:w-[min(84vw,480px)]" : "w-screen px-5 md:w-[min(84vw,480px)] md:px-0 md:pr-[4vw]")}>
              <h3 className={`${HEAD} m-0 text-[clamp(1.8rem,8.5vw,2.6rem)] md:text-[clamp(3.2rem,6vw,6.2rem)]`}>Not sure which one?</h3>
              <p className="mb-4 mt-3 text-[14px] font-medium leading-[1.45] text-neutral-700 md:mb-6 md:mt-5 md:text-[20px] md:leading-snug md:text-black">
                Tell us about your goals and health history and we’ll point you to the right plan.
              </p>
              <a href={help.href} className={`inline-flex h-11 items-center justify-between gap-2.5 self-stretch bg-black px-4 text-[14px] font-extrabold uppercase tracking-tight text-white transition duration-150 hover:opacity-80 active:scale-[0.98] active:opacity-80 md:h-14 md:justify-start md:self-start md:px-6 md:text-[18px] md:active:scale-100 ${FOCUS}`}>
                {help.label}
                <span className="block h-[22px] w-[22px]"><Icon name="Arrow" /></span>
              </a>
            </div>
          </div>
        </div>

        {/* mobile controls */}
        {isMobile && (
          <div className="flex items-center justify-between gap-3 border-t border-black/10 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2" role="group" aria-label="Browse plans">
            <button onClick={() => goToSlide(Math.max(0, active - 1))} disabled={active === 0} aria-label="Previous" className={ctrl}>
              <Icon name="Back" className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center">
              {Array.from({ length: total }, (_, i) => (
                <button
                  key={i}
                  onClick={() => goToSlide(i)}
                  aria-label={`Go to ${i === 0 ? "intro" : i === total - 1 ? "help" : plans[i - 1].name}`}
                  aria-current={active === i}
                  className={`group/dot flex h-11 w-5 items-center justify-center ${FOCUS}`}
                >
                  <span className={`block h-2.5 rounded-full border-2 border-black transition-all duration-200 ${active === i ? "w-5 bg-black" : "w-2.5 bg-transparent"}`} />
                </button>
              ))}
            </div>
            <button onClick={() => goToSlide(Math.min(total - 1, active + 1))} disabled={active === total - 1} aria-label="Next" className={ctrl}>
              <Icon name="Arrow" className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}