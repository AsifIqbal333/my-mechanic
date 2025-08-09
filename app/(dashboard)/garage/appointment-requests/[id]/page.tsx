import React from "react";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getAppointmentRequest } from "@/lib/garages";
import Section from "@/components/website/section";
import BackLink from "@/components/back-link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Phone, User } from "lucide-react";
import { BookingAttachment } from "@/types";
import ShowImage from "@/components/dashboard/show-image";
import ShowVideo from "@/components/dashboard/show-video";
import Lists from "@/components/dashboard/lists";
import SingleLine from "@/components/dashboard/single-line";

export default async function Page({
  params,
}: {
  params: {
    id: string;
  };
}) {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const appointmentRequest = await getAppointmentRequest(params.id);

  if (!appointmentRequest) {
    notFound();
  }

  const services = appointmentRequest.services
    ? JSON.parse(appointmentRequest.services)
    : [];
  const attachments = appointmentRequest.attachments
    ? JSON.parse(appointmentRequest.attachments)
    : [];

  const serviceOption = (service: string) => {
    switch (service) {
      case "pa-inspection":
        return "PA State Inspection";
      case "oil-change":
        return "Oil Change";
      case "brakes":
        return "Brakes";
      default:
        return service;
    }
  };

  return (
    <Section>
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <h2 className="text-lg md:text-xl md:font-semibold text-theme-blue mb-2">
          Request Details
        </h2>
        <BackLink link="/garage/appointment-requests" />
      </div>

      <Card className="w-full mt-5">
        <CardHeader>
          <CardTitle className="">Contact Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-xs md:text-sm">
            <div className="flex flex-col items-center md:flex-row gap-2">
              <div className="flex items-center gap-2 w-full">
                <User width={16} />
                <span>{appointmentRequest.name}</span>
              </div>
              <a
                href={`tel:${appointmentRequest.phoneNumber}`}
                className="flex items-center gap-2 w-full"
              >
                <Phone width={16} />
                <span>{appointmentRequest.phoneNumber}</span>
              </a>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="w-full mt-5">
        <CardHeader>
          <CardTitle className="">Vehicle Information</CardTitle>
        </CardHeader>
        <CardContent className="">
          <div className="flex flex-wrap items-center gap-2 w-full text-xs md:text-sm">
            <span>{appointmentRequest.vehicleYear ?? "N/A"}</span>
            <span>{appointmentRequest.vehicleBrand ?? "N/A"}</span>
            <span>{appointmentRequest.vehicleModel ?? "N/A"}</span>
          </div>
        </CardContent>
      </Card>

      <Card className="w-full mt-5">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Service Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex flex-col gap-2 w-full md:w-half">
              <span className="text-xs md:text-sm font-medium block w-full">
                Services
              </span>
              <ul className="marker:text-theme-blue list-disc ps-5 space-y-2 text-sm text-gray-600 dark:text-neutral-400">
                {services.map((item: string) => (
                  <li key={item}>{serviceOption(item)}</li>
                ))}
              </ul>
            </div>
            {appointmentRequest.issue && (
              <div className="flex flex-wrap gap-2 w-full">
                <span className="text-xs md:text-sm font-medium block capitalize">
                  Issue Description
                </span>
                <span className="block text-xs md:text-sm ">
                  {appointmentRequest.issue}
                </span>
              </div>
            )}

            <ShowFiles files={attachments} />
          </div>
        </CardContent>
      </Card>
    </Section>
  );
}

function ShowFiles({ files }: { files: BookingAttachment[] }) {
  return (
    <>
      {files.length > 0 &&
        files.map((file) =>
          file.type === "image" ? (
            <ShowImage key={file.path} src={file.path} />
          ) : (
            <ShowVideo key={file.path} src={file.path} />
          )
        )}
    </>
  );
}
