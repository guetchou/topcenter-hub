import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { contact, directionsUrl } from '@/lib/topcenterContact';
import { usePageContent } from '@/hooks/usePageContent';
import { ContactSection } from '@/components/sections/ContactSection';

const defaultHours = { weekdays: '9h – 18h', saturday: '10h – 15h', sunday: 'Fermé' };

export default function Contact() {
  const { data } = usePageContent('contact');
  const hours = data?.content?.hours ?? defaultHours;
  const { hash } = useLocation();

  useEffect(() => {
    if (hash === '#formulaire-contact') {
      document.getElementById('formulaire-contact')?.scrollIntoView();
    }
  }, [hash]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <Helmet>
        <title>Contact et itinéraire à Brazzaville | TopCenter</title>
        <meta name="description" content="Appelez TopCenter, écrivez à notre équipe ou trouvez votre itinéraire vers nos bureaux de Brazzaville." />
      </Helmet>
      <div className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Contactez-nous</h1>
        <p className="mt-3 text-muted-foreground">Choisissez comment joindre notre équipe ou venir à nos bureaux de Brazzaville.</p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section aria-labelledby="contact-details-title" className="space-y-5 rounded-xl border bg-card p-5 sm:p-6">
          <h2 id="contact-details-title" className="text-xl font-semibold">Coordonnées et itinéraire</h2>
          <address className="space-y-2 not-italic">
            <div className="flex items-start gap-3">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-muted-foreground">{contact.address}</p>
            </div>
            <a href={directionsUrl} className="inline-flex min-h-11 items-center gap-2 rounded-md border px-3 font-medium">
              Obtenir un itinéraire <ArrowUpRight size={17} aria-hidden="true" />
            </a>
            <div className="flex flex-col">
              <a className="inline-flex min-h-11 items-center gap-3 break-all underline underline-offset-4" href={contact.phoneHref}>
                <Phone size={19} className="shrink-0 text-primary" aria-hidden="true" />{contact.phone}
              </a>
              <a className="inline-flex min-h-11 items-center gap-3 break-all underline underline-offset-4" href={'mailto:' + contact.email}>
                <Mail size={19} className="shrink-0 text-primary" aria-hidden="true" />{contact.email}
              </a>
            </div>
          </address>
          <div className="border-t pt-4">
            <h3 className="flex items-center gap-3 font-semibold">
              <Clock size={19} className="text-primary" aria-hidden="true" /> Horaires de Brazzaville
            </h3>
            <dl className="mt-3 grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 text-sm text-muted-foreground">
              <dt>Lundi au vendredi</dt><dd>{hours.weekdays}</dd>
              <dt>Samedi</dt><dd>{hours.saturday}</dd>
              <dt>Dimanche</dt><dd>{hours.sunday}</dd>
            </dl>
          </div>
        </section>
        <ContactSection />
      </div>
    </div>
  );
}
