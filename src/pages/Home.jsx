import CursorDot from "../components/CursorDot";
import Footer from "../components/Footer";
import Header from "../components/Header";
import Hero from "../components/Hero";
import Manifesto from "../components/Manifesto";
import Programs from "../components/Programs";
import Testimonials from "../components/Testimonials";

export default function Home() {
  return (
    <>
     <CursorDot/>
      <Header />
      <Hero />
      <Manifesto />
      <Programs/>
      <Testimonials/>
      <Footer/>
    </>
  );
}