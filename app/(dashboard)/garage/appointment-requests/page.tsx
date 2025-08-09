import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getAppointmentRequests } from "@/lib/garages";
import Section from "@/components/website/section";
import AppointmentTable from "./appointment-table";

export default async function Page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }
  const appointments = await getAppointmentRequests(session.user.id);

  return (
    <Section className="mt-3 !pr-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-5">Appointment Requests</h2>
      </div>
      <AppointmentTable appointments={appointments} />
    </Section>
  );
}
