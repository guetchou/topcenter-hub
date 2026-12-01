
import { useOptimizedQuery } from "@/hooks/useOptimizedQuery";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  expertise?: string;
  image: string;
  specialties: string[];
  email?: string;
  linkedin?: string;
  bio?: string;
  order?: number;
}

// Membres déjà présentés dans la vitrine.
const teamMembers: TeamMember[] = [
  {
    id: "1",
    name: "Gess NGUIE",
    role: "Manager Général",
    expertise: "Gestion de projet, CRM, Business Développement",
    image: "/lovable-uploads/gess.jpg",
    specialties: ["Gestion d'entreprise", "CRM & VOIP", "Business Développement"]
  },
  {
    id: "2",
    name: "Myna BAYI",
    role: "Manager IT",
    expertise: "Manager Technique",
    image: "/lovable-uploads/bayimina.jpg",
    specialties: ["Réseaux & Télécom", "VOIP"]
  },
  {
    id: "3",
    name: "Nidda KIKAME",
    role: "Chargée de Projet",
    expertise: "Service Client Premium",
    image: "/lovable-uploads/nidda_photo.jpeg",
    specialties: ["Gestion d'équipe", "Formation", "Support VIP"]
  },
  {
    id: "4",
    name: "Caley BAYI",
    role: "Superviseur",
    expertise: "Support Technique",
    image: "/lovable-uploads/caley-portrait.jpg",
    specialties: ["Résolution de problèmes", "Coaching", "Analyse de données"]
  },
  {
    id: "5",
    name: "Jeancia NANTI",
    role: "Responsable Formation",
    expertise: "Développement des compétences",
    image: "/lovable-uploads/jeancia.jpeg",
    specialties: ["Formation initiale", "Amélioration continue", "E-learning"]
  }
];

export const useTeamMembers = () => {
  return useOptimizedQuery({
    queryKey: ['team-members'],
    queryFn: async () => teamMembers,
    offlineData: teamMembers,
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 1,
    refetchOnWindowFocus: false
  });
};
