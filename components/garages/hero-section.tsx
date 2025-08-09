import React from "react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, Share2, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Garage } from "@/prisma/client";

interface PageProps {
  garage: Garage;
  handleShare?: () => void;
  handleDirections?: () => void;
  showButtons?: boolean;
}

export default function HeroSection({
  garage,
  handleShare,
  handleDirections,
  showButtons = true,
}: PageProps) {
  return (
    <div className="relative bg-gradient-to-r from-blue-600 to-blue-800 text-white">
      <div className="absolute inset-0 bg-black/20"></div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row items-start gap-8">
          <Avatar className="h-24 w-24 lg:h-32 lg:w-32 border-4 border-white/20">
            <AvatarImage
              src={garage.logo || "/images/garage-default-image.jpg"}
              alt={garage.name || "Garage"}
            />
            <AvatarFallback className="text-2xl lg:text-4xl font-bold bg-white/10">
              {garage.name?.charAt(0) || "G"}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <h1 className="text-lg md:text-xl xl:text-2xl font-bold mb-2">
                  {garage.name || "Unnamed Garage"}
                </h1>
                {garage.description && (
                  <p className="text-base text-blue-100 mb-4">
                    {garage.description}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {garage.zipCode && (
                    <Badge
                      variant="secondary"
                      className="bg-white/20 text-white border-white/30"
                    >
                      {garage.zipCode}
                    </Badge>
                  )}
                  <Badge
                    variant="secondary"
                    className="bg-white/20 text-white border-white/30"
                  >
                    <Star className="h-3 w-3 mr-1" />
                    Professional Service
                  </Badge>
                </div>
              </div>

              {showButtons && (
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={handleShare}>
                    <Share2 className="h-4 w-4 mr-2" />
                    Share
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleDirections}
                  >
                    <Navigation className="h-4 w-4 mr-2" />
                    Directions
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
