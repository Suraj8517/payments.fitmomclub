import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Link } from "react-router-dom";

// change this to your real WhatsApp / contact link
const CONTACT_HREF = "#";

const FOCUS = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-black";

export default function NotFound() {
  const root = useRef(null);

  useEffect(() => {
    document.title = "Page not found | Fit Mom Club";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (reduced) return;
      gsap
        .timeline()
        .fromTo("[data-title]", { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: "power3.out" }, 0)
        .fromTo("[data-circle]", { scale: 0 }, { scale: 1, duration: 0.7, ease: "back.out(1.6)" }, 0.5)
        .fromTo("[data-fade]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: "none", stagger: 0.12 }, 0.6);
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <main
      ref={root}
      className="flex min-h-svh flex-col bg-white px-5 py-8 font-sans text-black md:px-8 md:py-10 lg:px-[3.5vw] lg:py-[3.5vw]"
    >
      {/* top: two short blocks */}
      <div className="grid grid-cols-1 gap-5 text-[13px] leading-[1.35] sm:grid-cols-2 md:text-[14px] lg:grid-cols-[17vw_17vw] lg:gap-[3vw] lg:text-[clamp(13px,1.05vw,17px)]">
        <p data-fade className="m-0 max-w-[18rem]">
          <strong className="font-semibold">Page not found</strong>
          <br />
          We could not find the page you were looking for.
        </p>
        <p data-fade className="m-0 max-w-[18rem]">
          The link may be broken, or the page may have moved. Let&rsquo;s get you back on track.
        </p>
      </div>

      {/* middle: giant 404 + round button */}
      <div className="flex flex-1 flex-col justify-center gap-8 py-10 lg:flex-row lg:items-center lg:justify-between lg:gap-[2vw] lg:py-0">
        <h1 className="m-0 font-serif text-[clamp(7rem,38vw,12rem)] font-normal leading-[1] tracking-[-0.03em] sm:text-[clamp(9rem,32vw,18rem)] lg:text-[clamp(8rem,24vw,32rem)]">
          <span className="-mb-[0.15em] block overflow-hidden pb-[0.15em]">
            <span data-title className="inline-block will-change-transform">404</span>
          </span>
        </h1>

        <Link
          data-circle
          to="/"
          className={`flex size-[7.5rem] flex-none items-center justify-center rounded-full bg-black px-4 text-center text-[15px] leading-[1.2] text-white transition-colors hover:bg-[#222] md:size-36 lg:size-[8.5vw] lg:text-[clamp(14px,1.2vw,20px)] ${FOCUS}`}
        >
          Back to
          <br />
          home
        </Link>
      </div>

      {/* bottom right */}
      <p
        data-fade
        className="m-0 max-w-[16rem] self-start text-[13px] leading-[1.35] md:text-[14px] lg:mr-[1vw] lg:max-w-[17vw] lg:self-end lg:text-[clamp(13px,1.05vw,17px)]"
      >
        <strong className="font-semibold">Need help?</strong>
        <br />
        Go back home to see our plans, or chat with our team{" "}
        <a href={CONTACT_HREF} className={`underline ${FOCUS}`}>
          here.
        </a>
      </p>
    </main>
  );
}