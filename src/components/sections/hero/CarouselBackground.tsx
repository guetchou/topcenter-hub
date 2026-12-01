import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

interface CarouselBackgroundProps {
  images: string[];
  interval?: number;
}

const controlClass = "relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white transition-[background-color,transform] duration-150 hover:bg-black active:scale-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none";

export const CarouselBackground = ({ images, interval = 5000 }: CarouselBackgroundProps) => {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const portraitsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onPreferenceChange = () => { if (preference.matches) setPlaying(false); };
    preference.addEventListener("change", onPreferenceChange);
    return () => preference.removeEventListener("change", onPreferenceChange);
  }, []);

  useEffect(() => {
    if (!playing || images.length < 2) return;
    // pas de rotation tant que l'onglet est masqué
    const timer = window.setInterval(() => { if (!document.hidden) setCurrent(index => (index + 1) % images.length); }, interval);
    return () => window.clearInterval(timer);
  }, [images.length, interval, playing, current]);

  // Parallaxe légère des portraits au défilement
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tic = false;
    const onScroll = () => {
      if (tic) return;
      tic = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (portraitsRef.current && y < 800) portraitsRef.current.style.transform = `translate3d(0, ${y * 0.18}px, 0)`;
        tic = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const step = (offset: number) => {
    setPlaying(false);
    setCurrent(index => (index + offset + images.length) % images.length);
  };

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {images.map((image, index) => (
          <img
            key={image}
            src={image}
            alt=""
            data-active={index === current}
            style={{ objectPosition: index === 0 ? "57% top" : "70% top" }}
            fetchPriority={index === 0 ? "high" : "auto"}
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-1000 ease-out data-[active=true]:opacity-100 motion-reduce:transition-none lg:scale-110 lg:blur-2xl"
          />
        ))}
        <div ref={portraitsRef} className="absolute inset-0 will-change-transform">
          {images.map((image, index) => (
            <img
              key={image}
              src={image}
              alt=""
              data-portrait-active={index === current}
              style={{ "--hero-cycle": `${interval + 1500}ms` } as CSSProperties}
              className="hero-portrait absolute inset-y-0 right-0 hidden h-full w-auto max-w-[62%] object-contain object-right opacity-0 transition-opacity duration-1000 ease-out [mask-image:linear-gradient(to_right,transparent,black_29%)] data-[portrait-active=true]:opacity-100 motion-reduce:transition-none lg:block"
            />
          ))}
        </div>
        <div className="absolute inset-0 bg-[#0b1427]/70 lg:bg-transparent lg:bg-gradient-to-r lg:from-[#0b1427]/95 lg:via-[#0b1427]/70 lg:to-[#0b1427]/20" />
      </div>
      {images.length > 1 && (
        <div role="group" aria-label="Carrousel de présentation" className="absolute inset-x-0 bottom-5 z-20 flex justify-center gap-2">
          <button type="button" aria-label="Image précédente" className={controlClass} onClick={() => step(-1)}>
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button type="button" aria-label={playing ? "Mettre le carrousel en pause" : "Relancer le carrousel"} className={controlClass} onClick={() => setPlaying(value => !value)}>
            {playing && (
              <svg aria-hidden="true" viewBox="0 0 46 46" className="hero-anneau pointer-events-none absolute -inset-px h-[46px] w-[46px] -rotate-90">
                <circle cx="23" cy="23" r="22" className="fill-none stroke-white/20" strokeWidth="2" />
                <circle key={current} cx="23" cy="23" r="22" className="hero-anneau-progres fill-none" strokeWidth="2" style={{ animationDuration: `${interval}ms` }} />
              </svg>
            )}
            {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
          </button>
          <button type="button" aria-label="Image suivante" className={controlClass} onClick={() => step(1)}>
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
};
