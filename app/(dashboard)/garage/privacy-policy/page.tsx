import { getSettingByKey } from "@/lib/fetchers";
import React from "react";
import { getSession } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { Garage } from "@/prisma/client";
import { getGarageByUser } from "@/lib/garages";
import PageContent from "@/components/garages/page-content";

export default async function Page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const garage = await getGarageByUser(session.user.id);
  if (!garage) {
    notFound();
  }

  const pageKey = `${garage.subdomain}-privacy-policy`;

  const page = await getSettingByKey(pageKey);

  return <PageContent pageKey={pageKey} pageContent={page?.value} />;
}
