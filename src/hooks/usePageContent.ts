
import { useQuery } from "@tanstack/react-query";
import { fetchData } from "@/services/api";
import publicPages from "../../backend/content/pages.json";
import { useApiError } from "./useApiError";

export interface PageContent {
  id: string;
  page_key: string;
  title: string;
  description: string | null;
  content: Record<string, any>;
  meta_tags: {
    title: string;
    description: string;
  } | null;
  is_active: boolean;
}

// Définition des contenus statiques de secours (fallback)
const fallbackContents: Record<string, Partial<PageContent>> = publicPages;

export const usePageContent = (pageKey: string) => {
  const { handleError, isServerUnavailable } = useApiError();

  return useQuery({
    queryKey: ['page-content', pageKey],
    queryFn: async (): Promise<PageContent | null> => {
      try {
        // Si on sait déjà que le serveur est inaccessible, utiliser directement le fallback
        if (isServerUnavailable) {
          console.log(`Serveur indisponible, utilisation du contenu fallback pour ${pageKey}`);
          
          // Si un contenu fallback existe pour cette page, le convertir en objet PageContent
          if (fallbackContents[pageKey]) {
            return {
              id: `fallback-${pageKey}`,
              page_key: pageKey,
              title: fallbackContents[pageKey].title || `Page ${pageKey}`,
              description: fallbackContents[pageKey].description || null,
              content: fallbackContents[pageKey].content || {},
              meta_tags: fallbackContents[pageKey].meta_tags || {
                title: fallbackContents[pageKey].title || `Page ${pageKey}`,
                description: fallbackContents[pageKey].description || ""
              },
              is_active: true
            };
          }
          
          throw new Error('Le serveur est temporairement indisponible.');
        }

        return await fetchData<PageContent>(`/content/pages/${encodeURIComponent(pageKey)}`);
      } catch (error) {
        console.error(`Erreur dans usePageContent pour ${pageKey}:`, error);
        
        // Utiliser handleError pour standardiser la gestion des erreurs
        handleError(error as Error);
        
        // Si un contenu fallback existe pour cette page, le retourner au lieu de propager l'erreur
        if (fallbackContents[pageKey]) {
          console.log(`Retour du contenu fallback pour ${pageKey} après erreur`);
          return {
            id: `fallback-${pageKey}`,
            page_key: pageKey,
            title: fallbackContents[pageKey].title || `Page ${pageKey}`,
            description: fallbackContents[pageKey].description || null,
            content: fallbackContents[pageKey].content || {},
            meta_tags: fallbackContents[pageKey].meta_tags || {
              title: fallbackContents[pageKey].title || `Page ${pageKey}`,
              description: fallbackContents[pageKey].description || ""
            },
            is_active: true
          };
        }
        
        // Si aucun fallback n'est disponible, propager l'erreur
        throw error;
      }
    },
    retry: 1, // Limiter les tentatives de réessai
    retryDelay: 1000, // Délai entre les tentatives
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    // Permet de récupérer les données depuis le cache en mode hors ligne
    structuralSharing: true,
  });
};
