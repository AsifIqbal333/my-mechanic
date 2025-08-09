import Section from "@/components/website/section";
import { contactMessages } from "@/lib/fetchers";
import React from "react";
import { DataTable } from "./data-table";
import { columns } from "./columns";

export const dynamic = "force-dynamic";

export default async function Queries() {
  const messages = await contactMessages();

  return (
    <Section className="mt-3">
      <h2 className="text-2xl text-theme-blue mb-5">Contact Message Queries</h2>
      <DataTable data={messages} />
    </Section>
  );
}
