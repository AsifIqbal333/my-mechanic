import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getUsers } from "@/lib/fetchers";
import { DataTable } from "./data-table";

export default async function Mechanics() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const data = await getUsers("mechanic");

  return (
    <Section className="mt-3">
      <DataTable data={data} />
    </Section>
  );
}
