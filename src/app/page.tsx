import About from "@/components/About";
import Contact from "@/components/Contact";
import Hero from "@/components/Hero";
import PageLoader from "@/components/PageLoader";
import TimelineSection from "@/components/TimelineSection";
import { PageLoadProvider } from "@/context/PageLoadContext";

export default function Home() {
  return (
    <PageLoadProvider>
      <PageLoader />
      <Hero />
      <About />
      <section id="experience">
        <TimelineSection />
      </section>
      <section id="contact">
        <Contact />
      </section>
    </PageLoadProvider>
  );
}
