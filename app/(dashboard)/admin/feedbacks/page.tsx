import Section from "@/components/website/section";
import { getFeedbacks } from "@/lib/fetchers";
import React from "react";
import { DataTable } from "./data-table";

export const dynamic = "force-dynamic";

export default async function Feedbacks() {
  const feedbacks = await getFeedbacks();

  return (
    <Section className="mt-3">
      <h2 className="text-2xl text-theme-blue mb-5">Feedbacks</h2>
      <DataTable data={feedbacks} />
    </Section>
  );
}
