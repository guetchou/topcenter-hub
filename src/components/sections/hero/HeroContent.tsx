import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const HeroContent = () => (
  <div className="max-w-2xl text-left">
    <h1 className="text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl xl:text-6xl">
      Externalisez votre relation client au Congo
    </h1>
    <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
      Depuis Brazzaville, TopCenter prend en charge vos appels, votre support client et vos opérations de téléphonie d’entreprise.
    </p>
    <div className="mt-8 flex flex-wrap items-center gap-3">
      <Button asChild size="lg" className="bg-white text-[#142442] hover:bg-white/90">
        <Link to="/devis">Demander un devis <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" /></Link>
      </Button>
      <Button asChild size="lg" variant="outline" className="border-white/50 bg-transparent text-white hover:bg-white/10 hover:text-white">
        <Link to="/contact">Parler à notre équipe</Link>
      </Button>
    </div>
    <Link to="/services" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-white underline decoration-white/50 underline-offset-4 hover:decoration-white">
      Découvrir nos services <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  </div>
);
