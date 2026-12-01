import { Card, CardContent } from "@/components/ui/card";

const partners = [
  {
    id: 1,
    name: "Congo Télécom",
    logo: "/lovable-uploads/Logo_Congotelecom.png",
    website: "https://www.congotelecom.cg"
  },
  {
    id: 2,
    name: "MTN",
    logo: "/lovable-uploads/Logo-MTN.png",
    website: "https://www.mtn.cg"
  },
  {
    id: 3,
    name: "Airtel",
    logo: "/lovable-uploads/logo-airtel.jpg",
    website: "https://www.airtel.cg"
  },
  {
    id: 4,
    name: "ACPCE",
    logo: "/lovable-uploads/acpce-logo.png",
    website: "https://www.acpce.cg"
  },
  {
    id: 5,
    name: "PSIPJ",
    logo: "/lovable-uploads/psipj-logo.jpg",
    website: "https://www.psipj.org"
  },
  {
    id: 6,
    name: "BLT",
    logo: "/lovable-uploads/Logo-BLT.gif",
    website: "https://www.blt.cg"
  },
  {
    id: 7,
    name: "Infomaniak",
    logo: "/lovable-uploads/logo-infomaniak.png",
    website: "https://www.infomaniak.com"
  }
];

export const PartnersSection = () => (
  <section className="bg-muted/30 py-16" aria-labelledby="partners-title">
    <div className="container">
      <h2 id="partners-title" className="mb-10 text-center text-3xl font-bold">Nos partenaires</h2>
      <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-4 md:grid-cols-4">
        {partners.map((partner) => (
          <li key={partner.id}>
            <a href={partner.website} className="block h-full rounded-lg focus-visible:outline focus-visible:outline-primary">
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardContent className="flex flex-col items-center gap-3 p-3 text-center sm:p-5">
                  <span className="flex h-16 w-full items-center justify-center rounded bg-white">
                    <img
                      src={partner.logo}
                      alt=""
                      className="max-h-full max-w-full object-contain"
                      loading="lazy"
                      onError={(event) => { event.currentTarget.hidden = true; }}
                    />
                  </span>
                  <span className="text-sm font-medium">{partner.name}</span>
                </CardContent>
              </Card>
            </a>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
