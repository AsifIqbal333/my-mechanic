import OnsiteServiceQuestion from "@/components/website/pages/onsite-service-question";
import { fetchServices, getSettingByKey } from "@/lib/fetchers";
import { ServiceWithQuestion } from "@/types";
import React from "react";

export default async function OnsiteServicePage({
  params,
}: {
  params: { slug: string };
}) {
  const service = params.slug;
  const services: ServiceWithQuestion[] = await fetchServices(
    "on-site-service",
    true
  );

  const copyEmail = await getSettingByKey("copy-email");

  return (
    <OnsiteServiceQuestion
      service={service}
      services={services}
      emails={copyEmail ? copyEmail.value : ""}
    />
  );
}
