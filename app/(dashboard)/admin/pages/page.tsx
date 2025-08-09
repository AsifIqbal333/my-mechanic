import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Setting } from "@/prisma/client";
import prisma from "@/lib/prisma";
import Section from "@/components/website/section";
import { DataTable } from "./data-table";

export default async function Page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const pages: Setting[] = await prisma.setting.findMany({
    where: {
      key: {
        in: ["terms-conditions", "privacy-policy"],
      },
    },
  });

  return (
    <Section className="mt-3">
      <DataTable pages={pages} />
    </Section>
  );
}
