
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, ArrowRight } from "lucide-react";
import type { BlogPost } from "@/types/blog";

interface BlogPostCardProps {
  article: BlogPost;
  articlePath?: string;
  formatDate: (date: string) => string;
}

export const BlogPostCard: React.FC<BlogPostCardProps> = ({ article, articlePath, formatDate }) => {
  const [failedImage, setFailedImage] = useState<string>();
  const imageUrl = article.featured_image_url;

  return (
    <Card className="h-full overflow-hidden border-border/70 transition-shadow hover:shadow-md">
      <div className="flex flex-col h-full">
        {imageUrl && imageUrl !== failedImage && (<div className="aspect-video overflow-hidden bg-muted">
          <img
            src={imageUrl}
            alt=""
            className="h-full w-full object-contain" loading="lazy" onError={() => setFailedImage(imageUrl)}
          />
        </div>)}
        <CardContent className="p-6 flex-1 flex flex-col">
          <div className="flex items-center text-sm text-muted-foreground mb-2">
            <Calendar className="w-4 h-4 mr-2" />
            {formatDate(article.created_at)}
          </div>
          <h3 className="font-semibold text-xl mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {article.title}
          </h3>
          <p className="text-muted-foreground mb-4 flex-1 line-clamp-3">
            {article.excerpt || article.content.substring(0, 150) + '...'}
          </p>
          <div className="flex items-center justify-between mt-auto">
            <Badge variant="outline" >{article.category}</Badge>
            <Button asChild variant="ghost" size="sm">
              <Link to={articlePath ?? `/actualites/${article.id}`} aria-label={`Lire · ${article.title}`}>
              Lire plus <ArrowRight className="ml-1 w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
            </Link>
            </Button>
          </div>
        </CardContent>
      </div>
    </Card>
  );
};
