import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getUsers } from "@/lib/fetchers";
import { columns } from "./columns";
import { DataTable } from "./data-table";

export default async function Customers() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const data = await getUsers("user");

  return (
    <Section className="mt-3">
      <h2 className="text-2xl text-theme-blue mb-5">Registered Customers</h2>
      <DataTable columns={columns} data={data} />
    </Section>
  );
}
