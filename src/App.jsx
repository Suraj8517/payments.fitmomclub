import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import ThankYou from "./pages/Thankyou";
import NotFound from "./pages/NotFound";
import CursorDot from "./components/CursorDot";



export default function App() {
  return (
    <>
  <CursorDot/>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/thank-you" element={<ThankYou />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}