import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import img1 from "../assets/testimonials/1.webp";
import img2 from "../assets/testimonials/2.webp";
import img3 from "../assets/testimonials/3.webp";
import img4 from "../assets/testimonials/4.webp";
import img5 from "../assets/testimonials/5.webp";
import img6 from "../assets/testimonials/6.webp";
import img7 from "../assets/testimonials/7.webp";
import img8 from "../assets/testimonials/8.webp";
import img9 from "../assets/testimonials/9.webp";
export const defaultTestimonials = [
  {
    quote:
      "Joining FitMom Club 3 months postpartum was life-changing. I lost over 10 kg, regained my confidence, and felt stronger, healthier, and more energetic every day.",
    name: "Roshini Ravunny",
    company: "Postpartum recovery, Personalized coaching",
  },
  {
    quote:
      "In just 3 months, I lost nearly 7 kg with constant motivation, personalized guidance, and enjoyable workouts. The journey felt simple, sustainable, and rewarding.",
    name: "Amuru Kishore",
    company: "Weight loss, Personalized coaching",
  },
  {
    quote:
      "Nobody made me feel guilty for slow weeks. The regular check-ins, nutrition guidance, and workout support helped me become stronger than I was before having my baby.",
    name: "Ananya Deshpande",
    company: "Strength training",
  },
];

// Gallery images – use landscape (horizontal) photos for best results.
export const defaultImages = [
  { src: img1, alt: "Fit Mom Club postnatal session" },
  { src: img2, alt: "Fit Mom Club toning session" },
  { src: img3, alt: "Fit Mom Club prenatal session" },
  { src: img4, alt: "Fit Mom Club postnatal session" },
  { src: img5, alt: "Fit Mom Club toning session" },
  { src: img6, alt: "Fit Mom Club prenatal session" },
  { src: img7, alt: "Fit Mom Club postnatal session" },
  { src: img8, alt: "Fit Mom Club toning session" },
  { src: img9, alt: "Fit Mom Club prenatal session" },
];

const css = `
@import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..700&display=swap');
.tm-root{font-family:'Inter',ui-sans-serif,system-ui,sans-serif;font-optical-sizing:auto;-webkit-font-smoothing:antialiased}
`;

const FOCUS = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-black";
const OPEN = "inset(0% 0% 0% 0%)";
const SHUT = "inset(0% 100% 0% 0%)"; // left edge fixed, width grows to the right
const IMAGES_PER_TESTIMONIAL = 3;

const Chevron = ({ dir }) => (
  <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === "prev" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
  </svg>
);

// every word lives in its own mask so a whole line can rise out of it
function Quote({ text }) {
  const words = `“${text}”`.split(" ");
  return (
    <blockquote className="m-0 mb-[0.8em] text-[clamp(1.4rem,5.6vw,2.5rem)] font-normal leading-[1.2] tracking-[-0.025em] [text-indent:1.5em] lg:mb-[0.93em] lg:text-[clamp(1.5rem,2.6vw,4rem)] lg:[text-indent:2em]">
      {words.map((w, i) => (
        <span key={i}>
          <span data-w className="-mb-[0.1em] inline-block overflow-hidden pb-[0.1em] align-top [text-indent:0]">
            <span data-wi className="inline-block will-change-transform [text-indent:0]">{w}</span>
          </span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </blockquote>
  );
}

const groupLines = (words) => {
  const lines = [];
  let top = null;
  words.forEach((w) => {
    const y = w.parentElement.offsetTop;
    if (top === null || Math.abs(y - top) > 6) { lines.push([]); top = y; }
    lines[lines.length - 1].push(w);
  });
  return lines;
};

export default function Testimonials({
  items = defaultTestimonials,
  images = defaultImages,
  interval = 5000,
  pauseOnHover = false,
}) {
  const root = useRef(null);
  const gallery = useRef(null);

  // testimonial state
  const cur = useRef(0);
  const busy = useRef(false);
  const timer = useRef(null);
  const tlRef = useRef(null);
  const [active, setActive] = useState(0);
  const [settled, setSettled] = useState(0);
  const [tick, setTick] = useState(0);

  // image state (completely independent from the testimonial)
  const imgCur = useRef(0);
  const imgZ = useRef(1);
  const imgTimer = useRef(null);
  const imgTl = useRef(null);
  const [imgActive, setImgActive] = useState(0);
  const [imgTick, setImgTick] = useState(0);

  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [reduced, setReduced] = useState(false);
  const n = items.length;
  const m = images.length;
  const imgInterval = interval / IMAGES_PER_TESTIMONIAL; // 3 images per testimonial

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setReduced(mq.matches);
    f(); mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => () => {
    clearTimeout(timer.current);
    clearTimeout(imgTimer.current);
    tlRef.current?.kill();
    imgTl.current?.kill();
  }, []);

  /* ---------------- testimonial text ---------------- */
  const goTo = useCallback((to) => {
    const from = cur.current;
    if (busy.current || to === from || to < 0 || to >= n) return;
    clearTimeout(timer.current);
    busy.current = true;
    cur.current = to;
    setActive(to);

    const slides = root.current.querySelectorAll("[data-slide]");
    const pick = (s) => ({
      s,
      count: s.querySelector("[data-count]"),
      meta: s.querySelector("[data-meta]"),
      words: Array.from(s.querySelectorAll("[data-wi]")),
    });
    const a = pick(slides[from]);
    const b = pick(slides[to]);

    const tl = gsap.timeline({ onComplete: () => { busy.current = false; setSettled(to); } });
    tlRef.current = tl;

    if (reduced) {
      tl.to(a.s, { autoAlpha: 0, duration: 0.2, ease: "none" }, 0)
        .to(b.s, { autoAlpha: 1, duration: 0.3, ease: "none" }, 0.2);
      return;
    }

    tl.to(a.s, { autoAlpha: 0, duration: 0.25, ease: "none" }, 0)
      .set(b.s, { autoAlpha: 1 }, 0.25)
      .fromTo(b.count, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: "none" }, 0.4);

    groupLines(b.words).forEach((line, i) => {
      tl.fromTo(line, { yPercent: 115 }, { yPercent: 0, duration: 0.6, ease: "power3.out" }, 0.4 + i * 0.12);
    });

    tl.fromTo(b.meta, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "none" }, 0.6);
  }, [n, reduced]);

  // auto switch testimonial every `interval` ms
  useEffect(() => {
    if (paused || !inView || n < 2) return;
    timer.current = setTimeout(() => {
      if (document.hidden) setTick((t) => t + 1);
      else goTo((cur.current + 1) % n);
    }, interval);
    return () => clearTimeout(timer.current);
  }, [settled, tick, paused, inView, interval, n, goTo]);

  /* ---------------- image gallery ---------------- */
  const showImage = useCallback((to) => {
    const from = imgCur.current;
    if (to === from || !gallery.current) return;
    imgCur.current = to;
    setImgActive(to);

    const layers = gallery.current.querySelectorAll("[data-layer]");
    const next = layers[to];
    imgZ.current += 1;
    gsap.set(next, { zIndex: imgZ.current });
    imgTl.current?.kill();

    if (reduced) {
      gsap.set(next, { clipPath: OPEN });
      return;
    }
    // new image wipes open from the left over the previous one
    imgTl.current = gsap.fromTo(
      next,
      { clipPath: SHUT },
      { clipPath: OPEN, duration: 0.8, ease: "power2.inOut" }
    );
  }, [reduced]);

  // change image every interval / 3 ms (so 3 images per testimonial)
  useEffect(() => {
    if (paused || !inView || m < 2) return;
    imgTimer.current = setTimeout(() => {
      if (!document.hidden) showImage((imgCur.current + 1) % m);
      setImgTick((t) => t + 1);
    }, imgInterval);
    return () => clearTimeout(imgTimer.current);
  }, [imgTick, paused, inView, imgInterval, m, showImage]);

  const btn = `flex size-11 flex-none md:size-14 items-center justify-center rounded-full bg-[#ededed] text-black transition-colors hover:bg-[#e0e0e0] lg:size-[max(48px,3.45vw)] ${FOCUS}`;

  return (
    <section
      id="testimonials"
      ref={root}
      aria-label="Testimonials"
      aria-roledescription="carousel"
      onMouseEnter={pauseOnHover ? () => setPaused(true) : undefined}
      onMouseLeave={pauseOnHover ? () => setPaused(false) : undefined}
      className="tm-root relative flex flex-col overflow-hidden bg-white text-black lg:min-h-[max(100svh,37.7vw)] lg:flex-row lg:items-center"
    >
      <style>{css}</style>

      {/* ---------- landscape image gallery (independent) ---------- */}
      <div className="px-5 pt-5 md:px-8 md:pt-8 lg:w-[50%] lg:flex-none lg:py-0 lg:pl-[6vw] lg:pr-[3vw]">
        <div
          ref={gallery}
          className="relative aspect-[4/3] w-full overflow-hidden bg-white grayscale contrast-110 md:aspect-[16/10] lg:aspect-[4/3]"
          aria-label="Photo gallery"
        >
          {images.map((im, i) => (
            <div
              key={i}
              data-layer
              className="absolute inset-0"
              style={{ clipPath: i === 0 ? OPEN : SHUT, zIndex: i === 0 ? 1 : 0 }}
            >
              <img src={im.src} alt={im.alt || ""} draggable={false} className="block h-full w-full object-contain" />
            </div>
          ))}

          {/* image progress dashes */}
          <div className="absolute bottom-3 left-3 z-[999] flex gap-1.5 md:bottom-4 md:left-4" aria-hidden="true">
            {images.map((_, i) => (
              <span
                key={i}
                className={"h-[3px] w-6 rounded-full transition-colors duration-300 md:w-8 " + (i === imgActive ? "bg-white" : "bg-white/40")}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ---------- testimonial text ---------- */}
      <div className="relative grid flex-1 min-w-0">
        {/* prev / next */}
        <div className="absolute right-5 top-4 z-10 flex gap-2.5 md:right-8 md:top-6 md:gap-3 lg:right-[2.5vw] lg:top-[2.97vw] lg:gap-[0.73vw]" role="group" aria-label="Browse testimonials">
          <button onClick={() => goTo((active - 1 + n) % n)} aria-label="Previous testimonial" className={btn}><Chevron dir="prev" /></button>
          <button onClick={() => goTo((active + 1) % n)} aria-label="Next testimonial" className={btn}><Chevron dir="next" /></button>
        </div>

        {items.map((t, i) => (
          <article
            key={t.name}
            data-slide
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${n}`}
            className={
              "relative col-start-1 row-start-1 flex flex-col justify-center px-5 pb-24 pt-10 md:px-8 md:pb-28 md:pt-14 lg:px-[2.5vw] lg:pb-[1.67vw] lg:pt-[8vw]" +
              (i === 0 ? "" : " invisible")
            }
          >
            <div className="w-full min-w-0 max-w-[40rem] lg:max-w-none">
              <Quote text={t.quote} />
              <div data-meta>
                <p className="m-0 text-[clamp(16px,4.6vw,22px)] font-semibold leading-[1.083] lg:text-[clamp(16px,1.25vw,30px)]">{t.name}</p>
                <p className="m-0 mt-[1.1em] text-[13px] md:text-[15px] font-medium leading-[1.19] text-[#979797] lg:mt-[1.44em] lg:text-[clamp(13px,0.835vw,20px)]">{t.company}</p>
              </div>
            </div>

            <div
              data-count
              aria-hidden="true"
              className="pointer-events-none absolute bottom-4 right-5 -z-0 text-[52px] md:bottom-6 md:right-8 md:text-[72px] font-bold leading-none tracking-[-0.04em] text-[#eee] lg:bottom-[1.67vw] lg:right-[2.5vw] lg:text-[5vw]"
            >
              /{i + 1}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}