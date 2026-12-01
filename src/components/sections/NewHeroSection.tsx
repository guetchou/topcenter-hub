import { useState } from "react";
import { CarouselBackground } from "./hero/CarouselBackground";
import { HeroContent } from "./hero/HeroContent";
import { HeroNetwork } from "./hero/HeroNetwork";

const backgroundImages = [
  "/lovable-uploads/agent-topcenter1.png",
  "/lovable-uploads/avatar-homme-femme.png",
];

// L'entrée ne s'arme que si la page est réellement affichée : sinon le texte reste visible d'emblée.
const peutAnimer = (): boolean =>
  typeof window !== "undefined" &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  document.visibilityState === "visible";

const NewHeroSection = () => {
  const [anime] = useState(peutAnimer);
  return (
    <section
      aria-label="Présentation de TopCenter"
      className={`relative isolate flex lg:min-h-[clamp(31rem,67svh,38rem)] items-center overflow-hidden bg-[#142442] text-white${anime ? " hero-anime" : ""}`}
    >
      <CarouselBackground images={backgroundImages} />
      <HeroNetwork />
      <div aria-hidden="true" className="hero-balayage pointer-events-none absolute inset-0" />
      <div className="container relative z-10 pb-24 pt-12 sm:pt-16 lg:py-24">
        <HeroContent />
      </div>
    </section>
  );
};

export default NewHeroSection;
