import { Link } from 'react-router-dom';

const pages = {
  careers: {
    title: 'Carrières',
    intro: 'Rejoignez TopCenter au Congo-Brazzaville et contribuez à améliorer la relation client.',
    blocks: [
      ['Nos métiers', 'Centre d’appels, CRM, téléphonie, intelligence artificielle et marketing numérique.'],
      ['Candidature spontanée', 'Envoyez votre CV et une lettre de motivation à notre équipe.'],
    ],
  },
  manager: {
    title: 'Le mot du manager général',
    intro: 'Gess Nguie présente la vision de TopCenter pour la communication professionnelle au Congo-Brazzaville.',
    blocks: [
      ['Notre engagement', 'Nous accompagnons les entreprises dans la gestion de leurs appels et de leur relation client, en tenant compte de leurs besoins propres.'],
      ['Notre approche', 'Notre équipe associe conseil, téléphonie professionnelle et accompagnement dans la durée.'],
    ],
  },
  values: {
    title: 'Nos valeurs ajoutées',
    intro: 'Un accompagnement adapté aux besoins des entreprises.',
    blocks: [
      ['Expertise et qualité', 'Des équipes spécialisées dans le service client, les centres d’appels et la téléphonie professionnelle.'],
      ['Innovation et flexibilité', 'Des outils de communication et des services qui évoluent avec les besoins de chaque organisation.'],
      ['Proximité et accompagnement', 'Un interlocuteur local, de la définition des besoins au suivi de la solution.'],
    ],
  },
  legal: {
    title: 'Mentions légales',
    intro: 'TopCenter édite ce site consacré à ses services de relation client, de CRM et de téléphonie professionnelle.',
    blocks: [
      ['Éditeur et publication', 'TopCenter · 28 rue Docteur Cureux, derrière les Immeubles fédéraux, centre-ville, Brazzaville, République du Congo. Le représentant légal de TopCenter assure la direction de la publication.'],
      ['Hébergement', 'Ce site est hébergé par OVHcloud (OVH SAS, 2 rue Kellermann, 59100 Roubaix, France).'],
      ['Contenus et données personnelles', 'Pour toute demande concernant les contenus publiés ou vos données personnelles, contactez TopCenter. Notre politique de confidentialité décrit le traitement de ces données.'],
    ],
  },
};

export default function LegacyInformation({ kind }: { kind: keyof typeof pages }) {
  const page = pages[kind];
  return (
    <article className="container max-w-3xl space-y-6 py-12">
      <h1 className="text-3xl font-bold">{page.title}</h1>
      <p>{page.intro}</p>
      {page.blocks.map(([heading, paragraph]) => (
        <section key={heading} className="space-y-2">
          <h2 className="text-xl font-semibold">{heading}</h2>
          <p>{paragraph}</p>
        </section>
      ))}
      <div className="flex flex-wrap gap-4">
        <a className="underline" href="mailto:contact@topcenter.cg">
          {kind === 'careers' ? 'Envoyer ma candidature' : 'contact@topcenter.cg'}
        </a>
        <Link className="underline" to={kind === 'legal' ? '/privacy-policy' : '/contact'}>
          {kind === 'legal' ? 'Politique de confidentialité' : 'Nous contacter'}
        </Link>
      </div>
    </article>
  );
}
