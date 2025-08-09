"use client";

import { CalendarEvent, Mode } from "@/types";
import { TimeSlot } from "@/prisma/client";
import { useState } from "react";
import Calendar from "../calendar/calendar";
import { activityColor } from "@/lib/utils";

interface PageProps {
  events: TimeSlot[];
}
export default function CalendarEvents(props: PageProps) {
  const [events, setEvents] = useState<CalendarEvent[]>(() => {
    return props.events.map((slot) => {
      let color = "";
      let title = "";
      if (slot.type === "activity") {
        color = activityColor();
        title = slot.reason!;
      } else {
        color = slot.priority == 1 ? "red" : "amber";
        title = `${
          slot.status === "pending" ? "Pending" : "Accepted"
        } - Repair estimate`;
      }

      return {
        id: slot.id,
        title: title,
        color: color,
        start: new Date(slot.startTime),
        end: new Date(slot.endTime),
      };
    });
  });
  const [mode, setMode] = useState<Mode>("month");
  const [date, setDate] = useState<Date>(new Date());

  return (
    <Calendar
      events={events}
      setEvents={setEvents}
      mode={mode}
      setMode={setMode}
      date={date}
      setDate={setDate}
    />
  );
}
