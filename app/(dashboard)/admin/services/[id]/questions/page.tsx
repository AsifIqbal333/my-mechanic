import BackLink from "@/components/back-link";
import Section from "@/components/website/section";
import { getService } from "@/lib/fetchers";
import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import ServiceQuestions from "@/components/dashboard/service-questions";

export default async function Page({
  params,
}: {
  params: {
    id: string;
  };
}) {
  const service = await getService(params.id);

  if (!service) {
    notFound();
  }
  // console.log(service);

  return (
    <Section className="mt-3 !pr-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-5">
          {service.name} Questions
        </h2>
        <BackLink link={`/admin/services`} />
      </div>
      <ServiceQuestions service={service} />
    </Section>
  );
}
