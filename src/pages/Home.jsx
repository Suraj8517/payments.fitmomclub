import CursorDot from "../components/CursorDot";
import Footer from "../components/Footer";
import Header from "../components/Header";
import Hero from "../components/Hero";
import Manifesto from "../components/Manifesto";
import Programs from "../components/Programs";
import Stats from "../components/Stats";
import Testimonials from "../components/Testimonials";

export default function Home() {
  return (
    <>
     <CursorDot/>
      <Header />
      <Hero />
      <Stats/>
      <Manifesto />
      <Programs/>
      <Testimonials/>
      <Footer/>
    </>
  );
}