import PageHeader from "@/components/garages/page-header";
import { getSettingByKey } from "@/lib/fetchers";
import { getGarageBySubdomainNoRelation } from "@/lib/garages";
import { notFound } from "next/navigation";
import React from "react";

export default async function Page({
  params,
}: {
  params: { subdomain: string };
}) {
  const garage = await getGarageBySubdomainNoRelation(params.subdomain);

  if (!garage) {
    return notFound();
  }

  const pageKey = `${garage.subdomain}-privacy-policy`;

  const page = await getSettingByKey(pageKey);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <PageHeader garage={garage} />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div dangerouslySetInnerHTML={{ __html: page ? page.value : "" }} />
      </div>
    </div>
  );
}
