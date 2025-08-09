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

const mapContainerStyle = {
  width: "100%",
  height: "400px",
};

const mapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: true,
  mapTypeControl: true,
  fullscreenControl: true,
  styles: [
    {
      featureType: "poi",
      elementType: "labels",
      stylers: [{ visibility: "off" }],
    },
  ],
};

const apiKey = process.env.NEXT_PUBLIC_GOOGLE_API_KEY! || "";

interface PageProps {
  garage: GarageWithRelation;
  workingSchedules: GarageWorkingSchedule[];
}

const GarageDetails = ({ garage, workingSchedules }: PageProps) => {
  const router = useRouter();
  const [selectedMarker, setSelectedMarker] = useState<boolean>(false);

  const center = {
    lat: parseFloat(garage.latitude || "40.7128"),
    lng: parseFloat(garage.longitude || "-74.0060"),
  };

  const onLoad = useCallback((map: google.maps.Map) => {
    // Optional: Store map reference if needed
  }, []);

  const onUnmount = useCallback((map: google.maps.Map) => {
    // Cleanup if needed
  }, []);

  const getDayName = (dayOfWeek: number): string => {
    const days = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    return days[dayOfWeek];
  };

  const formatTime = (time: string): string => {
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const handleDirections = () => {
    if (garage.address) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        garage.address
      )}`;
      window.open(url, "_blank");
    }
  };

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

  const handleCallNumber = () => {
    window.location.href = `tel:${garage.phone}`;
  };

  const handleSendEmail = () => {
    window.location.href = `mailto:${garage.email}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <HeroSection
        garage={garage}
        handleShare={handleShare}
        handleDirections={handleDirections}
      />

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

            {/* Services */}
            {garage.services && garage.services.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Our Services</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-5">
                    {garage.services.map((item: GarageServiceRelation) => (
                      <div
                        key={item.id}
                        className="flex flex-col items-center gap-4 rounded bg-theme-light-blue/50 hover:scale-110 p-2 cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-full bg-white shadow p-2">
                          <Image
                            src={item.service.logo}
                            width={100}
                            height={100}
                            className="w-full object-contain"
                            alt={item.service.name}
                          />
                        </div>

                        <p className="text-center text-xs sm:text-sm text-theme-gray-light">
                          {item.service.name}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Vehicle Makes */}
            {garage.makes && garage.makes.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Vehicle Makes We Service</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-5">
                    {garage.makes.map((item: GarageMakeRelation) => (
                      <div
                        key={item.make.id}
                        className="flex flex-col items-center gap-4 rounded hover:bg-theme-light-blue/50 p-2 cursor-pointer"
                      >
                        <Image
                          src={item.make.logo}
                          width={100}
                          height={100}
                          className="w-16 md:w-16 object-contain mt-auto"
                          alt={item.make.name}
                        />
                        <p className="border rounded-full w-[4.5rem] sm:w-[5.5rem] md:w-28 text-center mt-auto text-[10px] text-xs sm:text-sm md:text-base">
                          {item.make.name}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Map and Hours */}
          <div className="space-y-6">
            {/* Map */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Location
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <LoadScript googleMapsApiKey={apiKey}>
                  <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    center={center}
                    zoom={15}
                    onLoad={onLoad}
                    onUnmount={onUnmount}
                    options={mapOptions}
                  >
                    <Marker
                      position={center}
                      onClick={() => setSelectedMarker(true)}
                    />

                    {selectedMarker && (
                      <InfoWindow
                        position={center}
                        onCloseClick={() => setSelectedMarker(false)}
                      >
                        <div className="p-2">
                          <h3 className="font-semibold text-lg mb-1">
                            {garage.name || "Garage"}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2">
                            {garage.address}
                          </p>
                          <Button size="sm" onClick={handleDirections}>
                            Get Directions
                          </Button>
                        </div>
                      </InfoWindow>
                    )}
                  </GoogleMap>
                </LoadScript>
              </CardContent>
            </Card>

            {/* Working Hours */}
            {workingSchedules && workingSchedules.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Working Hours
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {workingSchedules
                      .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
                      .map((schedule) => (
                        <div
                          key={schedule.id}
                          className="flex justify-between items-center"
                        >
                          <span className="font-medium text-gray-900">
                            {getDayName(schedule.dayOfWeek)}
                          </span>
                          <span className="text-gray-600">
                            {schedule.isClosed ? (
                              <span className="text-red-600">Closed</span>
                            ) : (
                              `${formatTime(schedule.openTime)} - ${formatTime(
                                schedule.closeTime
                              )}`
                            )}
                          </span>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            )}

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
                <Button
                  variant="outline"
                  className="w-full"
                  size="lg"
                  onClick={handleDirections}
                >
                  <Navigation className="h-4 w-4 mr-2" />
                  Get Directions
                </Button>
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

export default GarageDetails;
