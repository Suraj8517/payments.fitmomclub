import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Home from "./pages/Home";
import ThankYou from "./pages/Thankyou";
import NotFound from "./pages/NotFound";
import CursorDot from "./components/CursorDot";
import Loader from "./components/Loader";

export default function App() {
  const [loading, setLoading] = useState(true);

  const handleLoaded = () => {
    setLoading(false);
    ScrollTrigger.refresh(); 
  };

  return (
    <>
      {loading && <Loader onDone={handleLoaded} />}
      <CursorDot />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/thank-you" element={<ThankYou />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}