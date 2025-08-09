import {
  fetchMakes,
  getEstimate,
  getMechanic,
  getMechanicSchedule,
  getUser,
} from "@/lib/fetchers";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { EstimateWithRelation, EstimateWithSection } from "@/types";
import EstimateRequest from "@/components/dashboard/estimate-request";
import Section from "@/components/website/section";
import BackLink from "@/components/back-link";
import { isOwnerMechanic } from "@/lib/utils";
import { Make, Mechanic, User, WorkingSchedule } from "@/prisma/client";
import Estimate from "@/components/dashboard/estimate";

export default async function page({
  params,
}: {
  params: {
    id: string;
  };
}) {
  const session = await getSession();
  if (!session?.user || session.user.role !== "mechanic") {
    redirect("/login");
  }

  const estimate: EstimateWithSection = await getEstimate(params.id);

  if (!estimate) {
    notFound();
  }

  const isOwner = isOwnerMechanic(session.user.id);
  const mechanic = (await getMechanic(session.user.id)) as Mechanic;
  const hourlyRate = mechanic.hourlyRate ? Number(mechanic.hourlyRate) : null;

  const makes: Make[] = await fetchMakes();

  const schedules: WorkingSchedule[] = await getMechanicSchedule(
    session.user.id
  );

  return (
    <Section className="mt-2 md:!pr-5">
      <div className="flex items-center justify-between mb-5">
        {/* Estimate Detail */}
        <h2 className="text-lg md:text-xl text-theme-blue"></h2>
        <BackLink link="/mechanic/direct-estimates" />
      </div>

      <Estimate
        type="direct"
        isMechanic={true}
        isOwner={isOwner}
        canCreateEstimate={true}
        estimate={estimate}
        labourTime={""}
        service={null}
        mechanicId={session.user.id}
        role={"mechanic"}
        hourlyRate={hourlyRate}
        makes={makes}
        schedules={schedules}
      />
    </Section>
  );
}
