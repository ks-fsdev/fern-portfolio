import About from "@/components/About";
import Contact from "@/components/Contact";
import Hero from "@/components/Hero";
import TimelineSection from "@/components/TimelineSection";

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <section id="experience">
        <TimelineSection />
      </section>
      <section id="contact">
        <Contact />
      </section>
    </>
  );
}
