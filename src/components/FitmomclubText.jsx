import { useEffect, useState } from "react";
import img1 from "../assets/hero/img1.webp";
import img2 from "../assets/hero/img2.webp";
import img3 from "../assets/hero/img3.webp";


const DEFAULT_SCREENS = [
  { src: img1, alt: "Sample app mockup: finance dashboard with balance card" },
  { src: img2, alt: "Sample app mockup: skincare shop discover screen" },
  { src: img3, alt: "Sample app mockup: music player screen" },
];

const WORD = "FitMom Club . ";

function MarqueeRow({ className = "", reverse = false, duration = 14 }) {

  return (
    <div aria-hidden="true" className="overflow-hidden">
      <div
        className={`fp-track flex w-max whitespace-pre font-black leading-none tracking-[-0.06em] text-[26vw] sm:text-[18vw] lg:text-[14vw] ${className}`}
        style={{
          animationDuration: `${duration}s`,
          animationDirection: reverse ? "reverse" : "normal",
        }}
      >
        <span>{WORD}</span>
        <span>{WORD}</span>
      </div>
    </div>
  );
}

export default function FMCSection({
  screens = DEFAULT_SCREENS,
  title = "Glass Skin, Spring Campaign",
  description = "Art direction and retouching for a skincare launch. Shot in Berlin.",
  ctaLabel = "View project",
  onCtaClick,
  interval = 3000,
}) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (screens.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setActive((i) => (i + 1) % screens.length), interval);
    return () => clearInterval(id);
  }, [screens.length, interval]);

  return (
    <section className="relative min-h-[100svh] w-full overflow-hidden bg-white font-sans text-black">
      <style>{`
        @keyframes fp-scroll {
          from { transform: translate3d(0, 0, 0) }
          to   { transform: translate3d(-50%, 0, 0) }
        }
        .fp-track {
          animation: fp-scroll linear infinite;
          will-change: transform;
          backface-visibility: hidden;
        }
        @media (prefers-reduced-motion: reduce) {
          .fp-track { animation: none; }
        }
      `}</style>

      {/* Stage: marquee rows + mockup, centered in the upper part of the screen */}
      <div className="absolute inset-x-0 top-[38%] -translate-y-1/2">
        <div className="relative flex flex-col">
          <MarqueeRow reverse duration={5.5} className="text-[#f4f4f4]" />
          <MarqueeRow duration={3.5} className="text-black" />

          {/* Mockup, crossfading through the screens */}
          <div className="absolute left-1/2 top-1/2 z-20 aspect-[3/4] w-[58vw] max-w-[260px] -translate-x-1/2 -translate-y-1/2 overflow-hidden sm:max-w-[320px] lg:max-w-[380px]">
            {screens.map((s, i) => (
              <img
                key={s.src}
                src={s.src}
                alt={s.alt}
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out ${
                  i === active ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

    
    </section>
  );
}