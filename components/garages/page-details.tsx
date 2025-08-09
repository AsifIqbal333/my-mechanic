"use client";

import React, { useState, useCallback } from "react";
import {
  GoogleMap,
  LoadScript,
  Marker,
  InfoWindow,
} from "@react-google-maps/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  Navigation,
  Info,
  Building2,
  ExternalLink,
  CircleCheckBig,
} from "lucide-react";
import {
  GarageMakeRelation,
  GarageServiceRelation,
  GarageWithRelation,
  GarageWorkingSchedule,
} from "@/types";
import Image from "next/image";
import HeroSection from "./hero-section";
import { garageLink } from "@/lib/utils";
import { useRouter } from "next/navigation";
import PageHeader from "./page-header";

interface PageProps {
  garage: GarageWithRelation;
}

const PageDetails = ({ garage }: PageProps) => {
  const router = useRouter();

  const handleCallNumber = () => {
    window.location.href = `tel:${garage.phone}`;
  };

  const handleSendEmail = () => {
    window.location.href = `mailto:${garage.email}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <PageHeader garage={garage} />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5" />
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {garage.address && (
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-gray-500 mt-0.5" />
                    <div>
                      <p className="font-medium">Address</p>
                      <p className="text-gray-600">{garage.address}</p>
                    </div>
                  </div>
                )}

                {garage.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="font-medium">Phone</p>
                      <a
                        href={`tel:${garage.phone}`}
                        className="text-blue-600 hover:underline"
                      >
                        {garage.phone}
                      </a>
                    </div>
                  </div>
                )}

                {garage.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="font-medium">Email</p>
                      <a
                        href={`mailto:${garage.email}`}
                        className="text-blue-600 hover:underline"
                      >
                        {garage.email}
                      </a>
                    </div>
                  </div>
                )}

                {garage.customDomain && (
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="font-medium">Website</p>
                      <a
                        href={`https://${garage.customDomain}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline flex items-center gap-1"
                      >
                        {garage.customDomain}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Description */}
            {garage.bio && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    About Us
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 leading-relaxed">{garage.bio}</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Map and Hours */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  className="w-full"
                  size="lg"
                  onClick={() =>
                    router.push(
                      `${garageLink(garage.subdomain!)}/book-appointment`
                    )
                  }
                >
                  <CircleCheckBig className="h-4 w-4 mr-2" />
                  Book Appointment
                </Button>
                {garage.phone && (
                  <Button
                    variant="outline"
                    className="w-full"
                    size="lg"
                    onClick={handleCallNumber}
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Call Now
                  </Button>
                )}
                {garage.email && (
                  <Button
                    variant="outline"
                    className="w-full"
                    size="lg"
                    onClick={handleSendEmail}
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Send Email
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PageDetails;
