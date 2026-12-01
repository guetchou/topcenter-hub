import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

export default function TestimonialsPage() {
  return (
    <section className="container max-w-3xl space-y-4 py-12">
      <Helmet><title>Références clients | TopCenter</title></Helmet>
      <h1 className="text-3xl font-bold">Références clients</h1>
      <p>Contactez-nous pour échanger sur des références adaptées à votre projet.</p>
      <Link className="underline" to="/contact">Contacter TopCenter</Link>
    </section>
  );
}
