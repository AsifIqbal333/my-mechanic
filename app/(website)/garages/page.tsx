import React from "react";
import Section from "@/components/website/section";
import { getGarages, getUniqueZipCodes } from "@/lib/garages";
import GarageList from "@/components/garages/garage-list";
import GarageMap from "@/components/garages/garage-map";
import Garages from "@/components/garages";

export default async function Page() {
  const garages = await getGarages();
  const zipCodes = await getUniqueZipCodes();

  return (
    <Section>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 space-y-1">
          <h1 className="text-lg md:text-xl font-semibold">
            Find Garages Near You
          </h1>
          <p className="text-gray-600">
            Discover auto repair services near you
          </p>
        </div>

        <Garages garages={garages} zipCodes={zipCodes} />
      </div>
    </Section>
  );
}
