import { useCalendarContext } from "../../calendar-context";
import { isSameDay } from "date-fns";
import { hours } from "./calendar-body-margin-day-margin";
import CalendarBodyHeader from "../calendar-body-header";
import CalendarEvent from "../../calendar-event";

export default function CalendarBodyDayContent({ date }: { date: Date }) {
  const { events } = useCalendarContext();
  const dayEvents = events.filter((event) => isSameDay(event.start, date));

  return (
    <div className="flex flex-col flex-grow">
      {/* The day header (e.g., "Mon 24") */}
      <CalendarBodyHeader date={date} />

      {/* Hour blocks (we do a subtle border so lines from the margin appear continuous) */}
      <div className="flex-1 relative">
        {hours.map((hour) => (
          <div key={hour} className="h-16 md:h-32 border-b group" />
        ))}

        {/* Render each event (absolutely positioned if it spans multiple hours) */}
        {dayEvents.map((event) => (
          <CalendarEvent key={event.id} event={event} />
        ))}
      </div>
    </div>
  );
}
