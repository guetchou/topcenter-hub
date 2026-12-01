import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const TITRE = "Externalisez votre relation client au Congo";

export const HeroContent = () => (
  <div className="max-w-2xl text-left">
    <h1 aria-label={TITRE} className="text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl xl:text-6xl">
      {TITRE.split(" ").map((mot, i) => (
        <span key={i} aria-hidden="true">
          <span className="hero-mot"><span style={{ "--i": i } as CSSProperties}>{mot}</span></span>{" "}
        </span>
      ))}
    </h1>
    <p className="hero-entre mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg" style={{ animationDelay: ".55s" }}>
      Depuis Brazzaville, TopCenter prend en charge vos appels, votre support client et vos opérations de téléphonie d’entreprise.
    </p>
    <div className="hero-entre mt-8 flex flex-wrap items-center gap-3" style={{ animationDelay: ".7s" }}>
      <Button asChild size="lg" className="hero-btn hero-reflet bg-white text-[#142442] hover:bg-white/90">
        <Link to="/devis">Demander un devis <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" /></Link>
      </Button>
      <Button asChild size="lg" variant="outline" className="hero-btn border-white/50 bg-transparent text-white hover:border-white hover:bg-white/10 hover:text-white">
        <Link to="/contact">Parler à notre équipe</Link>
      </Button>
    </div>
    <Link to="/services" className="hero-entre hero-btn mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-white underline decoration-white/50 underline-offset-4 hover:decoration-white" style={{ animationDelay: ".85s" }}>
      Découvrir nos services <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  </div>
);
