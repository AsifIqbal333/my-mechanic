import { format } from "date-fns";
import { cn } from "@/lib/utils";

// 24 hours array
export const hours = Array.from({ length: 24 }, (_, i) => i);

export default function CalendarBodyMarginDayMargin({
  className,
}: {
  className?: string;
}) {
  return (
    /**
     * Use a repeating-linear-gradient to create two lines per hour:
     * - The darker line (#e2e2e2) at the top of the hour
     * - The lighter line (#ebebeb) at the half-hour
     * The pattern repeats every 16px on mobile (8px half-hour) and 32px on desktop (16px half-hour).
     * The position is shifted down 33px so lines begin below the day header.
     */
    <div
      className={cn(
        "w-12 flex flex-col relative",
        // Shift lines down 33px so they start below the header
        "bg-[position:0_33px]",
        // Mobile: 16px total height per hour
        "bg-[length:100%_16px]",
        "bg-[repeating-linear-gradient(" +
          "to_bottom," +
          "#e2e2e2 0px," + // hour line color
          "#e2e2e2 1px," +
          "transparent 1px," +
          "transparent 7px," +
          "#ebebeb 8px," + // half-hour line color
          "#ebebeb 9px," +
          "transparent 9px," +
          "transparent 16px" +
          ")]",
        // Desktop: 32px total height per hour
        "md:bg-[length:100%_32px]",
        "md:bg-[position:0_33px]",
        "md:bg-[repeating-linear-gradient(" +
          "to_bottom," +
          "#e2e2e2 0px," +
          "#e2e2e2 1px," +
          "transparent 1px," +
          "transparent 15px," +
          "#ebebeb 16px," +
          "#ebebeb 17px," +
          "transparent 17px," +
          "transparent 32px" +
          ")]",
        className
      )}
    >
      {/* A top bar to align with the day header (33px) */}
      <div className="h-[33px] border-b" />

      {hours.map((hour) => (
        <div key={hour} className="relative h-16 md:h-32 px-1">
          {/* Show label for each hour except hour 0 (if you prefer) */}
          {hour !== 0 && (
            <span className="absolute text-[10px] md:text-xs text-muted-foreground -top-2 md:-top-2.5 left-0">
              {format(new Date().setHours(hour, 0, 0, 0), "h a")}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
