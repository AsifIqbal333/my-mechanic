import React from "react";
import Section from "@/components/website/section";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getMechanicTimeSlots } from "@/lib/fetchers";
import { CalendarEvent } from "@/types";
import CalendarEvents from "@/components/dashboard/calendar-events";

export default async function Calendar() {
  const session = await getSession();
  if (!session?.user || session.user.role !== "mechanic") {
    redirect("/login");
  }

  const timeSlots = await getMechanicTimeSlots(session.user.id);

  return (
    <Section className="mt-3">
      <div className="space-y-2 mb-3">
        <h1 className="text-lg md:text-xl text-theme-blue tracking-tight">
          My Schedule & Events
        </h1>
        <p className="text-muted-foreground">
          View and manage all your repair appointments alongside personal events
          in one intuitive calendar. Stay organized and in control of your day.
        </p>
      </div>
      <CalendarEvents events={timeSlots} />
    </Section>
  );
}
