import FMCSection from "../components/FitmomclubText";
import Features from "../components/Features";
import Footer from "../components/Footer";
import Header from "../components/Header";
import Hero from "../components/Hero";
import Manifesto from "../components/Manifesto";
import Programs from "../components/Programs";
import Stats from "../components/Stats";
import Testimonials from "../components/Testimonials";
import AppSection from "../components/AppSection";

export default function Home() {
  return (
    <div className="relative overflow-hidden bg-white font-sans text-black">
      <Header />
      <Hero />
      <Stats/>
      <Manifesto />
      <Features/>
      <Programs/>
      <AppSection/>
      <Testimonials/>
      <Footer/>
    </div>
  );
}