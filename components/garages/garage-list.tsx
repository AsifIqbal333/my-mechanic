// components/garage/garage-list.tsx
import { Garage } from "@/prisma/client";
import { Card, CardContent } from "../ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { garageLink } from "@/lib/utils";

export default function GarageList({ garages }: { garages: Garage[] }) {
  return (
    <div className="space-y-4">
      {garages.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">
            No garages found matching your criteria
          </p>
        </div>
      ) : (
        garages.map((garage) => (
          <Card key={garage.id} className="hover:shadow-md transition-shadow">
            <Link href={garageLink(garage.subdomain!)} target="_blank">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage
                      src={garage.logo || "/images/garage-default-image.jpg"}
                      alt={garage.name || "Garage"}
                    />
                    <AvatarFallback>
                      {garage.name?.charAt(0) || "G"}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-1">
                          {garage.name || "Unnamed Garage"}
                        </h3>
                        {garage.zipCode && (
                          <Badge variant="secondary" className="mb-2">
                            {garage.zipCode}
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* {garage.bio && (
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {garage.bio}
                    </p>
                  )} */}

                    <div className="space-y-2">
                      {garage.address && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="h-4 w-4" />
                          <span>{garage.address}</span>
                        </div>
                      )}

                      {garage.phone && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="h-4 w-4" />
                          <span>{garage.phone}</span>
                        </div>
                      )}

                      {garage.email && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail className="h-4 w-4" />
                          <span>{garage.email}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>
        ))
      )}
    </div>
  );
}
