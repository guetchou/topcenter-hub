import { useInfiniteQuery } from '@tanstack/react-query';
import { fetchData } from '@/services/api';
import { useAuth } from '@/providers/AuthProvider';
import { Button } from '@/components/ui/button';

interface ContactMessage {
  id: string;
  full_name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
}

interface InboxPage {
  messages: ContactMessage[];
  nextBefore: string | null;
}

export default function ContactInbox() {
  const { user } = useAuth();
  const inbox = useInfiniteQuery({
    queryKey: ['contact-inbox', user?.id],
    initialPageParam: '',
    queryFn: ({ pageParam }) => fetchData<InboxPage>(
      '/contact/inbox' + (pageParam ? '?before=' + encodeURIComponent(pageParam) : '')
    ),
    getNextPageParam: page => page.nextBefore ?? undefined,
    staleTime: 0,
  });
  const messages = inbox.data?.pages.flatMap(page => page.messages) ?? [];

  return (
    <section aria-labelledby="contact-inbox-title" className="container max-w-4xl space-y-5 py-12">
      <h1 id="contact-inbox-title" className="text-3xl font-bold">Messages de contact</h1>
      {inbox.isLoading && <p role="status">Chargement des messages…</p>}
      {inbox.isError && <p role="alert">Impossible de charger les messages.</p>}
      {inbox.data && messages.length === 0 && <p>Aucun message reçu.</p>}
      {messages.map(item => (
        <article key={item.id} className="space-y-2 rounded-lg border p-5">
          <h2 className="text-xl font-semibold break-words">{item.subject}</h2>
          <p className="break-words">{item.full_name} · <a className="underline" href={`mailto:${item.email}`}>{item.email}</a></p>
          <time dateTime={item.created_at}>{new Date(item.created_at).toLocaleString('fr-FR')}</time>
          <p className="whitespace-pre-wrap break-words">{item.message}</p>
        </article>
      ))}
      {inbox.hasNextPage && (
        <Button onClick={() => void inbox.fetchNextPage()} disabled={inbox.isFetchingNextPage}>
          Messages précédents
        </Button>
      )}
    </section>
  );
}
