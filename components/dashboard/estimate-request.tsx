import BackLink from "@/components/back-link";
import Section from "@/components/website/section";
import { ChatProps, UploadEstimateWithRelation } from "@/types";
import ContactInfo from "@/components/dashboard/contact-info";
import VehcileInfo from "@/components/dashboard/vehicle-info";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ShowImage from "@/components/dashboard/show-image";
import SingleLine from "@/components/dashboard/single-line";
import ChatModule from "@/components/dashboard/chat-module";
import { isOwnerMechanic } from "@/lib/utils";
import Estimate from "./estimate";
import { WorkingSchedule } from "@/prisma/client";
import { getMechanicSchedule } from "@/lib/fetchers";

interface PageProps {
  service: UploadEstimateWithRelation;
  chatProps?: ChatProps;
  showChat?: boolean;
  mechanicId?: string;
  role: "mechanic" | "estimator" | "admin" | "customer";
  hourlyRate?: number | null;
}

export default async function EstimateRequest({
  service,
  chatProps,
  showChat = true,
  role,
  mechanicId,
  hourlyRate,
}: PageProps) {
  const estimate = service.estimates[0];

  const isMechanic = role === "mechanic" || role === "estimator";
  const isOwner = isMechanic ? isOwnerMechanic(mechanicId!) : false;
  const canCreateEstimate = isMechanic ? true : false;
  const vehicleInfoCorrect: boolean = service?.vehicleInfoCorrect === "Yes";

  let schedules: WorkingSchedule[] = [];
  if (mechanicId) {
    schedules = (await getMechanicSchedule(mechanicId)) as WorkingSchedule[];
  }

  return (
    <Section className="mt-3 !pr-5">
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <h2 className="text-lg md:text-xl md:font-semibold text-theme-blue">
          Estimate Details
        </h2>
        <BackLink link={`/${role}/estimates-uploaded`} />
      </div>
      <div className="flex flex-col gap-6 mt-6">
        {/* <Card>
        <div className="flex items-center justify-between p-4">
          <h2 className="text-lg md:text-xl text-theme-blue font-semibold leading-none tracking-tight">
            Uploaded Estimate
          </h2>
        </div>
      </Card> */}
        <ContactInfo
          email={service.query.email}
          phone={service.query.phone}
          zipCode={service.query.zipCode}
          isCorrect={vehicleInfoCorrect}
          isMask={role === "estimator"}
        />

        {service.vehicle && <VehcileInfo {...service.vehicle} />}

        <Card className="w-full">
          <CardHeader>
            <CardTitle className="">Estimate Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <ShowImage title="Estimate" src={service.estimate} />
              <SingleLine title="Additional Comment" value={service.comment!} />
            </div>
          </CardContent>
        </Card>

        <Estimate
          type="upload"
          isMechanic={isMechanic}
          isOwner={isOwner}
          canCreateEstimate={canCreateEstimate}
          estimate={estimate}
          labourTime={""}
          service={service}
          mechanicId={mechanicId}
          role={role}
          hourlyRate={hourlyRate}
          schedules={schedules}
        />

        {chatProps && showChat && <ChatModule {...chatProps} />}
      </div>
    </Section>
  );
}
