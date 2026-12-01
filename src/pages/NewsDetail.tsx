import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon } from "lucide-react";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { fetchData } from "@/services/api";
import type { BlogPost } from "@/types/blog";

const NewsDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const { data: news, isLoading, isError } = useQuery({
    queryKey: ['public-news', id],
    queryFn: async () => {
      try {
        return await fetchData<BlogPost>(`/content/news/${encodeURIComponent(id ?? '')}`);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) return null;
        throw error;
      }
    },
    enabled: Boolean(id),
  });

  if (isLoading) return <p role="status">Chargement de l’article…</p>;

  if (!news) {
    return (
      <div className="container py-8">
        <h1>{isError ? 'Actualité indisponible' : 'Article non trouvé'}</h1>
        <Button onClick={() => navigate("/actualites")}>Retour aux actualités</Button>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <Button
        variant="ghost"
        className="group mb-8"
        onClick={() => navigate("/actualites")}
      >
        <ArrowLeft className="w-4 h-4 mr-2 transition-transform group-hover:-translate-x-1" />
        Retour aux actualités
      </Button>

      <Card className="max-w-4xl mx-auto">
        {news.featured_image_url && (
          <div className="overflow-hidden bg-muted">
            <img 
              src={news.featured_image_url}
              alt={news.title} 
              className="max-h-[min(60vh,36rem)] w-full object-contain"
            />
          </div>
        )}
        <CardHeader>
          <div className="flex items-center justify-between mb-4">
            <Badge variant={news.category === "company" ? "default" : "secondary"}>
              {news.category}
            </Badge>
            <div className="flex items-center text-sm text-muted-foreground">
              <CalendarIcon className="w-4 h-4 mr-1" />
              {new Date(news.published_at ?? news.created_at).toLocaleDateString('fr-FR')}
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-4">{news.title}</h1>
          <p className="text-lg text-muted-foreground">{news.excerpt}</p>
        </CardHeader>
        <CardContent>
          <div className="prose max-w-none">
            {news.content.split('\n').map((paragraph, index) => (
              <p key={index} className="mb-4">{paragraph}</p>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NewsDetail;