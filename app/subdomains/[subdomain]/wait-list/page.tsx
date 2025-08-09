import { WaitListForm } from "@/components/forms/wait-list-form";
import PageHeader from "@/components/garages/page-header";
import Heading from "@/components/website/heading";
import Section from "@/components/website/section";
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <PageHeader garage={garage} />

      <Section className="py-8">
        <h3 className="text-xl sm:text-xl md:text-2xl font-semibold text-center mb-3">
          Get Early Access
        </h3>
        <p className="text-base font-medium text-center">
          Want early access and updates? Enter your info and we&apos;ll keep you
          in the loop.
        </p>

        <WaitListForm userId={garage.userId} />
      </Section>
    </div>
  );
}
