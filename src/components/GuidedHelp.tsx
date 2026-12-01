import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const topics = [
  { label: 'Nos services', match: /service|offre|appel|crm|téléphon/i, text: 'Découvrez nos prestations de relation client et de téléphonie.', path: '/services', action: 'Voir les services' },
  { label: 'Un devis', match: /devis|prix|tarif|coût|budget/i, text: 'Notre formulaire permet de calculer une estimation hors taxes et de transmettre votre demande.', path: '/devis', action: 'Demander un devis' },
  { label: 'Un rendez-vous', match: /rendez|réserv|créneau/i, text: 'Connectez-vous à votre compte pour choisir un service et un créneau.', path: '/book', action: 'Réserver un rendez-vous' },
  { label: 'Nous joindre', match: /contact|adresse|itinéraire|horaire|mail|brazzaville/i, text: 'Retrouvez notre adresse à Brazzaville, notre téléphone et le formulaire de contact.', path: '/contact', action: 'Voir les coordonnées' },
];
const fallback = {
  label: '', text: 'Je peux vous orienter sur les services, les devis et les rendez-vous. Pour une autre demande, écrivez à notre équipe.',
  path: '/contact#formulaire-contact', action: 'Écrire à TopCenter',
};

export function GuidedHelp() {
  const [input, setInput] = useState('');
  const [reply, setReply] = useState<{ question: string; answer: typeof fallback }>();

  function ask(question: string) {
    const value = question.trim();
    if (!value) return;
    setReply({ question: value, answer: topics.find(topic => topic.label === value) ?? topics.slice(1).find(topic => topic.match.test(value)) ?? (topics[0].match.test(value) ? topics[0] : undefined) ?? fallback });
    setInput('');
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(input);
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="ghost" aria-label="Ouvrir l’assistant TopCenter" className="min-h-11 min-w-11 gap-2 px-2 sm:px-3">
          <MessageCircle size={19} aria-hidden="true" /><span className="hidden sm:inline">Aide</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto rounded-xl [&>button]:grid [&>button]:h-11 [&>button]:w-11 [&>button]:place-items-center">
        <DialogTitle className="pr-10">Assistant TopCenter</DialogTitle>
        <DialogDescription>Assistant automatique. Pour joindre un conseiller, utilisez le formulaire de contact.</DialogDescription>
        <div className="flex flex-wrap gap-2" aria-label="Sujets fréquents">
          {topics.map(topic => (
            <Button key={topic.label} type="button" variant="outline" className="min-h-11" onClick={() => ask(topic.label)}>
              {topic.label}
            </Button>
          ))}
        </div>
        <div aria-live="polite" aria-atomic="true" className="min-h-24 rounded-lg bg-muted p-3">
          {reply ? <>
            <p className="font-semibold break-words">{reply.question}</p>
            <p className="mt-2 text-sm">{reply.answer.text}</p>
            <DialogClose asChild>
              <Link className="mt-2 inline-flex min-h-11 items-center underline" to={reply.answer.path}>{reply.answer.action}</Link>
            </DialogClose>
          </> : <p className="text-sm">Que puis-je vous aider à trouver ?</p>}
        </div>
        <form className="flex flex-wrap gap-2" onSubmit={submit}>
          <label htmlFor="guided-help-question" className="sr-only">Votre question</label>
          <Input id="guided-help-question" className="min-h-11 min-w-0 flex-1" value={input}
            onChange={event => setInput(event.target.value)} maxLength={200} placeholder="Votre question" required />
          <Button type="submit" className="min-h-11">Envoyer</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
