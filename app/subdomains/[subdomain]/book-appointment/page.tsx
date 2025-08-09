import { getGarageBySubdomainNoRelation } from "@/lib/garages";
import React from "react";
import { notFound } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import HeroSection from "@/components/garages/hero-section";
import BookAppointment from "@/components/forms/book-appointment";
import { fetchMakes } from "@/lib/fetchers";

export default async function Page({
  params,
}: {
  params: { subdomain: string };
}) {
  const garage = await getGarageBySubdomainNoRelation(params.subdomain);

  if (!garage) {
    return notFound();
  }
  const makes = await fetchMakes();
  const vehicleBrands = makes.map((item) => item.name).sort();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <HeroSection garage={garage} showButtons={false} />

      <BookAppointment garage={garage} vehicleBrands={vehicleBrands} />
    </div>
  );
}
