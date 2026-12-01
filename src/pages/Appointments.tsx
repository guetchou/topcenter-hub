import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { fetchData } from '@/services/api';
import { useAuth } from '@/providers/AuthProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Appointment {
  id: number;
  date: string;
  time: string;
  service: string;
}

const Appointments = () => {
  const { user } = useAuth();
  const { data: appointments = [], isLoading, isError } = useQuery({
    queryKey: ['my-appointments', user?.id],
    queryFn: () => fetchData<Appointment[]>('/appointments'),
    staleTime: 0,
  });

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-6">Vos rendez-vous</h1>
      
      <Link className="underline" to="/book">Réserver un rendez-vous</Link>
      {isLoading ? <p role="status">Chargement des rendez-vous…</p> : isError ? (
        <p role="alert">Impossible de charger les rendez-vous.</p>
      ) : appointments.length > 0 ? (
        <div className="space-y-4">
          {appointments.map(appointment => (
            <Card key={appointment.id}>
              <CardHeader>
                <CardTitle>Rendez-vous #{appointment.id}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2">
                  <p className="text-sm font-medium">Date:</p>
                  <p>{appointment.date}</p>
                  <p className="text-sm font-medium">Heure:</p>
                  <p>{appointment.time}</p>
                  <p className="text-sm font-medium">Service:</p>
                  <p>{appointment.service}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p>Aucun rendez-vous programmé.</p>
      )}
    </div>
  );
};

export default Appointments;
