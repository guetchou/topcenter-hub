import { CarouselBackground } from "./hero/CarouselBackground";
import { HeroContent } from "./hero/HeroContent";

const backgroundImages = [
  "/lovable-uploads/agent-topcenter1.png",
  "/lovable-uploads/avatar-homme-femme.png",
];

const NewHeroSection = () => (
  <section aria-label="Présentation de TopCenter" className="relative isolate flex lg:min-h-[clamp(31rem,67svh,38rem)] items-center overflow-hidden bg-[#142442] text-white">
    <CarouselBackground images={backgroundImages} />
    <div className="container relative z-10 pb-24 pt-12 sm:pt-16 lg:py-24">
      <HeroContent />
    </div>
  </section>
);

export default NewHeroSection;
