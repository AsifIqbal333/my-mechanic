import GarageDetails from "@/components/garages/garage-details";
import PageDetails from "@/components/garages/page-details";
import { getMechanicSchedule } from "@/lib/fetchers";
import { getGarageBySubdomain } from "@/lib/garages";
import { randomString } from "@/lib/utils";
import { WorkingSchedule } from "@/prisma/client";
import { GarageWithRelation, GarageWorkingSchedule } from "@/types";
import { notFound } from "next/navigation";

export default async function SubdomainPage({
  params,
}: {
  params: { subdomain: string };
}) {
  const garage: GarageWithRelation | null = await getGarageBySubdomain(
    params.subdomain
  );

  if (!garage) {
    return notFound();
  }

  if (garage.type === "app") {
    return <PageDetails garage={garage} />;
  }

  const schedule: WorkingSchedule[] = await getMechanicSchedule(garage.userId);

  const workingSchedules: GarageWorkingSchedule[] = [];
  for (let index = 0; index < 7; index++) {
    const element = schedule.find((item) => item.dayOfWeek == index);
    if (element) {
      workingSchedules.push({
        id: element.id,
        dayOfWeek: element.dayOfWeek,
        openTime: element.startTime,
        closeTime: element.endTime,
        isClosed: false,
      });
    } else {
      workingSchedules.push({
        id: randomString(),
        dayOfWeek: index,
        openTime: "08:00",
        closeTime: "18:00",
        isClosed: true,
      });
    }
  }

  return (
    <>
      <GarageDetails garage={garage} workingSchedules={workingSchedules} />
    </>
  );
}
