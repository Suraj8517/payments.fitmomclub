import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocation, useNavigate } from "react-router-dom";

gsap.registerPlugin(ScrollTrigger);

// each label scrolls to the section whose id is the lowercase label
// -> <section id="programs"> and <section id="testimonials">
const NAV = ["Programs", "Testimonials"];
const LOCATION = "Berlin, DE";
const TIMEZONE = "Europe/Berlin";

function useClock() {
  const fmt = () =>
    new Intl.DateTimeFormat("en-US", {
      timeZone: TIMEZONE,
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

const smooth = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

const scrollToId = (id) =>
  document.getElementById(id)?.scrollIntoView({ behavior: smooth(), block: "start" });

/** Fixed navbar + clock. The small logo fades in once the hero is scrolled past. */
export default function Header() {
  const bar = useRef(null);
  const logo = useRef(null);
  const hidden = useRef(false);
  const time = useClock();
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: document.body,
      start: "top -40%",
      onToggle: (self) =>
        gsap.to(logo.current, { autoAlpha: self.isActive ? 1 : 0, duration: 0.4, overwrite: "auto" }),
    });
    return () => st.kill();
  }, []);

  // hide the header while scrolling down, show it again on any scroll up
  useEffect(() => {
    const setHidden = (hide) => {
      if (hidden.current === hide) return;
      hidden.current = hide;
      gsap.to(bar.current, {
        yPercent: hide ? -150 : 0,
        duration: smooth() === "auto" ? 0 : 0.4,
        ease: "power3.out",
        overwrite: "auto",
      });
    };
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => setHidden(self.direction === 1 && self.scroll() > 80),
    });
    return () => st.kill();
  }, []);

  // arriving on "/" with a #section (from another page, or a shared link) -> scroll to it
  useEffect(() => {
    if (pathname !== "/" || !hash) return;
    const t = setTimeout(() => scrollToId(hash.slice(1)), 100);
    return () => clearTimeout(t);
  }, [pathname, hash]);

  const goTo = (e, id) => {
    e.preventDefault();
    if (pathname === "/") scrollToId(id);
    else navigate(`/#${id}`); // e.g. from /thank-you or the 404 page
  };

  const goTop = (e) => {
    e.preventDefault();
    if (pathname === "/") window.scrollTo({ top: 0, behavior: smooth() });
    else navigate("/");
  };

  return (
    <header
      ref={bar}
      onFocus={() => {
        // keyboard users tabbing into the nav should always see it
        hidden.current = false;
        gsap.to(bar.current, { yPercent: 0, duration: 0.2, overwrite: "auto" });
      }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-start justify-between px-5 pt-5 font-sans md:px-[50px] md:pt-[40px]"
    >
      <a
        ref={logo}
        href="/"
        onClick={goTop}
        className="pointer-events-auto invisible text-sm font-extrabold tracking-tight md:text-base"
      >
        Fitmom Club
      </a>
      <nav className="pointer-events-auto ml-auto flex gap-6 text-[11px] font-extrabold uppercase tracking-tight md:ml-0 md:w-[40%] md:max-w-[640px] md:justify-end md:text-base">
        {NAV.map((n) => {
          const id = n.toLowerCase();
          return (
            <a key={n} href={`/#${id}`} onClick={(e) => goTo(e, id)} className="hover:opacity-60">
              {n}
            </a>
          );
        })}
      </nav>
    </header>
  );
}