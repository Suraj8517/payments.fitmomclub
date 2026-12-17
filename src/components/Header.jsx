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

/** Two slanted bars that cross into an X when the menu is open. */
function MenuIcon({ open }) {
  const bar = "transition-transform duration-300 motion-reduce:transition-none";
  const origin = { transformBox: "fill-box", transformOrigin: "center" };
  return (
    <svg viewBox="0 0 52 17" className="w-10 overflow-visible fill-current" aria-hidden="true">
      <polygon
        points="11,0 52,0 48,6 7,6"
        className={bar}
        style={{ ...origin, transform: open ? "translate(-3.5px, 5.5px) rotate(35deg)" : "none" }}
      />
      <polygon
        points="4,11 45,11 41,17 0,17"
        className={bar}
        style={{ ...origin, transform: open ? "translate(3.5px, -5.5px) rotate(-35deg)" : "none" }}
      />
    </svg>
  );
}

/** Fixed navbar + clock. The small logo fades in once the hero is scrolled past. */
export default function Header() {
  const bar = useRef(null);
  const logo = useRef(null);
  const hidden = useRef(false);
  const time = useClock();
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  // close the menu on any route change (including browser back)
  useEffect(() => setOpen(false), [pathname, hash]);

  // while the menu is open: lock page scroll, close on Escape or on resize to desktop
  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onResize = (e) => e.matches && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [open]);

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

  const closeMenu = () => {
    setOpen(false);
    document.body.style.overflow = ""; // unlock before we scroll
  };

  const goTo = (e, id) => {
    e.preventDefault();
    closeMenu();
    if (pathname === "/") scrollToId(id);
    else navigate(`/#${id}`); // e.g. from /thank-you or the 404 page
  };

  const goTop = (e) => {
    e.preventDefault();
    closeMenu();
    if (pathname === "/") window.scrollTo({ top: 0, behavior: smooth() });
    else navigate("/");
  };

  const links = (className) =>
    NAV.map((n) => {
      const id = n.toLowerCase();
      return (
        <a key={n} href={`/#${id}`} onClick={(e) => goTo(e, id)} className={className}>
          {n}
        </a>
      );
    });

  return (
    <>
      {/* Mobile menu panel. It sits outside <header> because the header is
          transformed by GSAP, which would break position: fixed. */}
      <nav
        id="mobile-menu"
        className={`fixed inset-0 z-40 flex flex-col justify-center gap-8 bg-black px-5 font-sans text-3xl font-extrabold uppercase tracking-tight text-white transition-all duration-300 motion-reduce:transition-none md:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        {links("hover:opacity-60")}
      </nav>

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
          className={`pointer-events-auto invisible text-sm font-extrabold tracking-tight md:text-base ${
            open ? "text-white md:text-inherit" : ""
          }`}
        >
          Fitmom Club
        </a>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className={`pointer-events-auto -mr-2 -mt-2 ml-auto p-2 md:hidden ${
            open ? "text-white" : "text-black"
          }`}
        >
          <MenuIcon open={open} />
        </button>

        <nav className="pointer-events-auto hidden gap-6 font-extrabold uppercase tracking-tight md:flex md:w-[40%] md:max-w-[640px] md:justify-end md:text-base">
          {links("hover:opacity-60")}
        </nav>
      </header>
    </>
  );
}