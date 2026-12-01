import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import api, { fetchData } from '@/services/api';
import { useAuth } from '@/providers/AuthProvider';
import { Button } from '@/components/ui/button';

interface ContentEntry {
  data: unknown;
  revision: number;
}

const labels: Record<string, string> = {
  menus: 'Menus', news: 'Actualités', 'page:about': 'À propos',
  'page:services': 'Services', 'page:contact': 'Contact', 'page:blog': 'Blog', 'page:faq': 'FAQ',
};

function Editor({ entry, contentKey }: { entry: ContentEntry; contentKey: string }) {
  const [text, setText] = useState(() => JSON.stringify(entry.data, null, 2));
  const [revision, setRevision] = useState(entry.revision);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const cache = useQueryClient();
  const { user } = useAuth();

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const data: unknown = JSON.parse(text);
      const response = await api.put<ContentEntry>('/content/admin/' + encodeURIComponent(contentKey), {
        revision, data,
      });
      cache.setQueryData(['content-admin', user?.id, contentKey], response.data);
      await cache.invalidateQueries({
        predicate: query => ['page-content', 'public-news'].includes(String(query.queryKey[0])),
      });
      setRevision(response.data.revision);
      setText(JSON.stringify(response.data.data, null, 2));
      setMessage('Contenu enregistré.');
    } catch (err) {
      setError(err instanceof SyntaxError ? 'Le contenu JSON est invalide.' :
        axios.isAxiosError(err) ? err.response?.data?.message ?? 'Enregistrement indisponible.' : 'Enregistrement indisponible.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <label htmlFor="content-json">Contenu JSON</label>
      <textarea id="content-json" rows={22} className="block w-full rounded-md border bg-background p-3 font-mono"
        value={text} onChange={event => setText(event.target.value)} required />
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <Button type="submit" disabled={saving}>Enregistrer</Button>
    </form>
  );
}

export default function PublicContentAdmin() {
  const { user } = useAuth();
  const [selected, setSelected] = useState('menus');
  const keys = useQuery({
    queryKey: ['content-admin-keys', user?.id],
    queryFn: () => fetchData<string[]>('/content/admin'),
  });
  const entry = useQuery({
    queryKey: ['content-admin', user?.id, selected],
    queryFn: () => fetchData<ContentEntry>('/content/admin/' + encodeURIComponent(selected)),
    enabled: Boolean(keys.data?.includes(selected)),
  });

  return (
    <section aria-labelledby="public-content-title" className="container max-w-4xl space-y-5 py-12">
      <h1 id="public-content-title" className="text-3xl font-bold">Contenus publics</h1>
      {keys.isLoading || entry.isLoading ? <p role="status">Chargement…</p> : null}
      {(keys.isError || entry.isError) && <p role="alert">Impossible de charger les contenus.</p>}
      {keys.data && (
        <label className="block">
          Contenu à modifier
          <select className="ml-2 rounded-md border bg-background p-2" value={selected} onChange={event => setSelected(event.target.value)}>
            {keys.data.map(key => <option key={key} value={key}>{labels[key] ?? key}</option>)}
          </select>
        </label>
      )}
      {entry.data && <Editor key={selected} entry={entry.data} contentKey={selected} />}
    </section>
  );
}
