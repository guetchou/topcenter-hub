
import React, { useState, memo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon } from "lucide-react";
import { Link } from "react-router-dom";

interface NewsCardProps {
  id: string;
  title: string;
  description: string;
  date: string;
  category: "company" | "industry";
  imageUrl?: string;
}

export const NewsCard = memo(({ id, title, description, date, category, imageUrl }: NewsCardProps) => {
  const [failedImage, setFailedImage] = useState<string>();

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-md">
      {imageUrl && imageUrl !== failedImage && (
        <div className="relative h-48 overflow-hidden">
          <img 
            src={imageUrl} 
            alt="" 
            className="object-cover w-full h-full transition-transform duration-300 hover:scale-105"
            loading="lazy"
            onError={() => setFailedImage(imageUrl)}
          />
        </div>
      )}
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <Badge 
            variant={category === "company" ? "default" : "secondary"}
          >
            {category === "company" ? "Top Center" : "Industrie"}
          </Badge>
          <div className="flex items-center text-sm text-muted-foreground">
            <CalendarIcon className="w-4 h-4 mr-1" />
            {date}
          </div>
        </div>
        <CardTitle className="line-clamp-2 group-hover:text-primary transition-colors">
          {title}
        </CardTitle>
        <CardDescription className="line-clamp-3">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Link to={`/actualites/${id}`} aria-label={`Lire la suite · ${title}`} className="text-primary hover:underline group">
          Lire la suite 
          <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
        </Link>
      </CardContent>
    </Card>
  );
});

NewsCard.displayName = 'NewsCard';

export default NewsCard;
