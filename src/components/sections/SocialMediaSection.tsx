import { Facebook, Linkedin, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const channels = [
  {
    name: "WhatsApp",
    icon: MessageCircle,
    description: "Échangez directement avec notre équipe.",
    action: "Écrire sur WhatsApp",
    url: "https://wa.me/242055344253",
  },
  {
    name: "Facebook",
    icon: Facebook,
    description: "Retrouvez les actualités de TopCenter.",
    action: "Voir la page Facebook",
    url: "https://www.facebook.com/topcenter.cg",
  },
  {
    name: "LinkedIn",
    icon: Linkedin,
    description: "Découvrez nos activités et nos opportunités professionnelles.",
    action: "Voir la page LinkedIn",
    url: "https://cg.linkedin.com/company/top-center-cg",
  },
];

export const SocialMediaSection = () => (
  <section className="py-16" aria-labelledby="social-title">
    <div className="container">
      <h2 id="social-title" className="mb-10 text-center text-3xl font-bold">Suivez-nous</h2>
      <ul className="mx-auto grid max-w-5xl gap-5 md:grid-cols-3">
        {channels.map(({ name, icon: Icon, description, action, url }) => (
          <li key={name}>
            <Card className="h-full">
              <CardContent className="flex h-full flex-col items-center gap-3 p-6 text-center">
                <Icon aria-hidden="true" className="h-8 w-8 text-primary" />
                <h3 className="text-xl font-semibold">{name}</h3>
                <p className="mb-2 flex-1 text-sm text-muted-foreground">{description}</p>
                <Button asChild variant="outline">
                  <a href={url}>{action}</a>
                </Button>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
