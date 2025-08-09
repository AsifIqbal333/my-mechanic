import Section from "@/components/website/section";
import { getRentalCars } from "@/lib/fetchers";
import React from "react";
import { DataTable } from "./data-table";

export default async function Page() {
  const data = await getRentalCars();
  return (
    <Section className="mt-3">
      <DataTable data={data} />
    </Section>
  );
}
