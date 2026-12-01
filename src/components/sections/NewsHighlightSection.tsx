
import React, { memo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchData } from "@/services/api";
import type { BlogPost } from "@/types/blog";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import NewsGrid from "./news/NewsGrid";
import type { NewsItem } from "./news/NewsGrid";

export const NewsHighlightSection = memo(() => {
  const { data: articles = [], isLoading, error } = useQuery({
    queryKey: ['public-news'],
    queryFn: () => fetchData<BlogPost[]>('/content/news'),
  });

  const newsItems: NewsItem[] = articles.slice(0, 3).map(article => ({
    id: article.id,
    title: article.title,
    excerpt: article.excerpt ?? '',
    date: format(new Date(article.published_at ?? article.created_at), 'd MMMM yyyy', { locale: fr }),
    category: article.category === 'Innovation' ? 'industry' : 'company',
    imageUrl: article.featured_image_url ?? undefined,
  }));

  return (
    <section className="py-12 bg-accent/30">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Actualités récentes</h2>
            <p className="text-muted-foreground mt-1">Restez informé des dernières nouvelles de TopCenter</p>
          </div>
          <Button variant="outline" asChild>
            <Link to="/actualites" className="flex items-center gap-1">
              Toutes les actualités
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        
        <NewsGrid 
          news={newsItems} 
          isLoading={isLoading}
          error={error}
          showViewAll={true}
          limit={3}
        />
      </div>
    </section>
  );
});

NewsHighlightSection.displayName = 'NewsHighlightSection';

export default NewsHighlightSection;
