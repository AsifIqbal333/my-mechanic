"use client";

import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Garage } from "@/prisma/client";
import Link from "next/link";

interface PageProps {
  garage: Garage;
}

export default function PageHeader({ garage }: PageProps) {
  const links = [
    {
      title: "Home",
      href: "/",
    },
    {
      title: "Privacy Policy",
      href: "/privacy-policy",
    },
    {
      title: "Wait List",
      href: "/wait-list",
    },
  ];

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: garage.name || "Garage Details",
          text: `Check out ${garage.name} - ${garage.bio}`,
          url: window.location.href,
        });
      } catch (error) {
        // Fallback to clipboard
        navigator.clipboard.writeText(window.location.href);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <div className="relative bg-gradient-to-r from-blue-600 to-blue-800 text-white">
      <div className="absolute inset-0 bg-black/20"></div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-start gap-8">
          <Avatar className="h-16 w-16 lg:h-28 lg:w-28 border-4 border-white/20">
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
                <div className="flex items-center flex-wrap gap-3 mt-3">
                  {links.map((item) => (
                    <div key={item.href}>
                      <Link href={item.href}>{item.title}</Link>
                    </div>
                  ))}
                </div>
              </div>

              <Button variant="secondary" size="sm" onClick={handleShare}>
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
