import OnsiteServices from "@/components/website/pages/on-site-services";
import { fetchServices } from "@/lib/fetchers";
import React from "react";
import prisma from "@/lib/prisma";
import { ServiceWithQuestion } from "@/types";
import { arrangeServices } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function Page() {
  const services: ServiceWithQuestion[] = await fetchServices(
    "on-site-service",
    true
  );

  return <OnsiteServices services={services} />;
}
