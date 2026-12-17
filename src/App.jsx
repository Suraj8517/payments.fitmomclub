import { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Home from "./pages/Home";
import ThankYou from "./pages/Thankyou";
import NotFound from "./pages/NotFound";
import CursorDot from "./components/CursorDot";
import Loader from "./components/Loader";
import Enroll from "./components/Enroll";

export default function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!loading) ScrollTrigger.refresh();
  }, [loading]);

  return (
    <>
      {loading && <Loader onDone={() => setLoading(false)} />}
      <CursorDot />
      {!loading && (
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/thank-you" element={<ThankYou />} />
          <Route path="*" element={<NotFound />} />
          <Route path="/enroll" element={<Enroll />} />
        </Routes>
      )}
    </>
  );
}