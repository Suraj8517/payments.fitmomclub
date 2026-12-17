import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const KEY = "returnPlan";

// Remembers the chosen program and scrolls back to its card when the person returns
export default function useReturnToPlan({ sec, track, st, flat }) {
  const { hash } = useLocation();
  const type = useNavigationType(); // "POP" = browser back button

  useEffect(() => {
    const name = sessionStorage.getItem(KEY);
    if (!name) return;
    // the person asked for another section, e.g. Testimonials or the logo
    if (type !== "POP" && hash !== "#programs") {
      sessionStorage.removeItem(KEY);
      return;
    }

    // wait for the pin to be built, and run after the Header's own hash scroll
    const timer = setTimeout(() => {
      sessionStorage.removeItem(KEY);
      const card = [...(track.current?.querySelectorAll("article") || [])].find(
        (a) => a.getAttribute("aria-label") === name
      );
      const slide = card?.closest("[data-slide]");
      if (!slide) return;

      ScrollTrigger.refresh();
      const t = track.current;

      if (flat || !st.current) {
        // phones: go to the section, then swipe the row to the card
        sec.current.scrollIntoView({ behavior: "instant", block: "start" });
        t.scrollTo({ left: slide.offsetLeft - (t.clientWidth - slide.offsetWidth) / 2, behavior: "instant" });
        return;
      }

      const d = Math.max(1, t.scrollWidth - window.innerWidth);
      const x = Math.min(d, Math.max(0, slide.offsetLeft + slide.offsetWidth / 2 - window.innerWidth / 2));
      const { start, end } = st.current;
      window.scrollTo({ top: start + (x / d) * (end - start), behavior: "instant" });
    }, 350);

    return () => clearTimeout(timer);
  }, []);

  return (name) => sessionStorage.setItem(KEY, name);
}