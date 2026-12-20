import Backdrop from "@/components/scene/Backdrop";
import AtmosphereCanvas from "@/components/scene/AtmosphereCanvas";
import ScrollFX from "@/components/layout/ScrollFX";
import Cursor from "@/components/layout/Cursor";
import Intro from "@/components/layout/Intro";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import Overlays from "@/components/layout/Overlays";
import Hero from "@/components/hero/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import Journey from "@/components/sections/Journey";
import Contact from "@/components/sections/Contact";

export default function Page() {
  return (
    <>
      <Backdrop />
      <AtmosphereCanvas />
      <ScrollFX />
      <Cursor />
      <Intro />
      <Nav />
      <main id="main" className="page-shell">
        <Hero />
        <div className="sections-stack">
          <About />
          <Skills />
          <Projects />
          <Journey />
          <Contact />
        </div>
      </main>
      <Footer />
      <Overlays />
    </>
  );
}
