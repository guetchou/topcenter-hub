import { ArrowUpRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { contact, directionsUrl } from '@/lib/topcenterContact';

export const MapLocation = () => (
  <section aria-labelledby="location-title" className="flex flex-wrap items-center justify-between gap-6 rounded-xl border bg-card p-6 md:p-8">
    <div className="max-w-xl space-y-2">
      <h2 id="location-title" className="flex items-center gap-2 text-2xl font-semibold">
        <MapPin size={22} className="shrink-0 text-primary" aria-hidden="true" /> Localisation et contact
      </h2>
      <p className="text-muted-foreground">{contact.address}</p>
    </div>
    <div className="flex flex-wrap gap-3">
      <a className="inline-flex min-h-11 items-center gap-1 rounded-md border px-4 font-medium" href={directionsUrl}>
        Itinéraire <ArrowUpRight size={17} aria-hidden="true" />
      </a>
      <Link className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 font-semibold text-primary-foreground" to="/contact">
        Nous contacter
      </Link>
    </div>
  </section>
);
