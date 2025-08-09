import BackLink from "@/components/back-link";
import Section from "@/components/website/section";
import { getServiceLaborTime, getService } from "@/lib/fetchers";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import AddLabourTimeButton from "@/components/dashboard/add-labour-time";
import { DataTable } from "./data-table";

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

  const isLabourTimeExist = await prisma.laborTime.count({
    where: {
      serviceId: service.id,
    },
  });

  const data = await getServiceLaborTime(service.id);

  return (
    <Section className="mt-3 !pr-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-5">
          {service.name} Labour Time
        </h2>
        <BackLink link={`/admin/services`} />
      </div>

      {isLabourTimeExist == 0 ? (
        <>
          <p>Labour time not set yet for this service.</p>
          <AddLabourTimeButton serviceId={service.id} />
        </>
      ) : (
        <>
          <DataTable data={data} />
        </>
      )}
    </Section>
  );
}
