import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import api, { fetchData } from '@/services/api';
import { useAuth } from '@/providers/AuthProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Service {
  id: number;
  name: string;
  duration: number;
}

export default function BookAppointment() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: services = [], isLoading, isError } = useQuery({
    queryKey: ['appointment-services', user?.id],
    queryFn: () => fetchData<Service[]>('/appointments/services'),
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError('');
    setSaving(true);
    try {
      await api.post('/appointments', {
        date: form.get('date'), time: form.get('time'), serviceId: Number(form.get('service')),
      });
      navigate('/appointments');
    } catch (err) {
      setError(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Réservation indisponible.' : 'Réservation indisponible.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-6">Réserver un rendez-vous</h1>
      <form onSubmit={handleSubmit} className="max-w-md mx-auto space-y-4">
        <p>Choisissez un créneau à l’heure de Brazzaville.</p>
        <label className="block">Date<Input name="date" type="date" required /></label>
        <label className="block">Heure<Input name="time" type="time" required /></label>
        <label className="block">
          Service
          <select name="service" defaultValue="" className="block w-full rounded-md border bg-background p-2" required>
            <option value="" disabled>Sélectionnez un service</option>
            {services.map(service => <option key={service.id} value={service.id}>{service.name} ({service.duration} min)</option>)}
          </select>
        </label>
        {isLoading && <p role="status">Chargement des services…</p>}
        {isError && <p role="alert">Les services sont indisponibles.</p>}
        {error && <p role="alert">{error}</p>}
        <Button type="submit" disabled={saving || services.length === 0}>Réserver</Button>
      </form>
    </div>
  );
}
