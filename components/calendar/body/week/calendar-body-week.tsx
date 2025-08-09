import { useCalendarContext } from "../../calendar-context";
import { startOfWeek, addDays } from "date-fns";
import CalendarBodyMarginDayMargin from "../day/calendar-body-margin-day-margin";
import CalendarBodyDayContent from "../day/calendar-body-day-content";

export default function CalendarBodyWeek() {
  const { date } = useCalendarContext();
  const weekStart = startOfWeek(date, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <div className="relative flex-1 overflow-hidden">
      <div className="relative flex h-full">
        {/* Sticky margin on the left (hour labels) */}
        <div className="sticky left-0 z-10 bg-background border-r border-border">
          <CalendarBodyMarginDayMargin />
        </div>

        {/* Scrollable day columns */}
        <div className="flex-1 overflow-x-auto">
          {/* min-w ensures horizontal scroll on small screens */}
          <div className="min-w-[700px] flex">
            {weekDays.map((day) => (
              <div
                key={day.toISOString()}
                className="flex-1 border-r border-border"
              >
                <CalendarBodyDayContent date={day} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
