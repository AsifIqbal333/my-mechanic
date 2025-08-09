"use client";

import React, { useState, useEffect } from "react";
import {
  format,
  addDays,
  startOfWeek,
  parseISO,
  isWithinInterval,
  areIntervalsOverlapping,
  isBefore,
  startOfToday,
} from "date-fns";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { WorkingSchedule, TimeSlot as TimeSlotDB } from "@/prisma/client";
import { TimeSlotData } from "@/types";
import { Button } from "../ui/button";

interface TimeSlot {
  start: Date;
  end: Date;
  priority: 1 | 2;
}

interface BlockedSlot {
  start: string; // ISO string
  end: string; // ISO string
  type: "booked" | "pending";
}

interface SlotStatus {
  status: "booked" | "pending" | "selected" | "available";
  priority: 0 | 1 | 2;
  overlappingSlots?: TimeSlot[];
}

interface MechanicScheduleCalendarProps {
  jobDurationHours: number;
  workingSchedules: WorkingSchedule[];
  mechanicId: string;
  isOpen: boolean;
  onClose: () => void;
  onSave: (selectedSlots: TimeSlotData[]) => void;
}

// ---------------------- COMPONENT ----------------------
const MechanicScheduleCalendar: React.FC<MechanicScheduleCalendarProps> = ({
  jobDurationHours,
  workingSchedules,
  isOpen,
  onClose,
  mechanicId,
  onSave,
}) => {
  const minStartTime = workingSchedules.reduce(
    (min, record) => {
      return record.startTime < min ? record.startTime : min;
    },
    workingSchedules.length > 0 ? workingSchedules[0].startTime : "00:00"
  );

  const maxEndTime = workingSchedules.reduce(
    (max, record) => {
      return record.endTime > max ? record.endTime : max;
    },
    workingSchedules.length > 0 ? workingSchedules[0].endTime : "23:59"
  );

  const [startHours, startMinutes] = minStartTime.split(":");
  const [endHours, endMinitues] = maxEndTime.split(":");
  const endingInterval = (Number(endHours) - Number(startHours)) * 2 + 1;

  // Selected slots that the mechanic chooses (override or normal)
  const [selectedSlots, setSelectedSlots] = useState<TimeSlot[]>([]);
  // Displayed week (using Monday as the week start)
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  // Fetched slots from the database (booked/pending) for current week
  const [fetchedBlockedSlots, setFetchedBlockedSlots] = useState<BlockedSlot[]>(
    []
  );
  // AlertDialog state for override warning and storing the pending booking details
  const [warningOpen, setWarningOpen] = useState(false);
  const [pendingBooking, setPendingBooking] = useState<TimeSlot | null>(null);

  // ---------------------- HELPERS ----------------------
  // Build a Date from a day plus a time string ("HH:mm")
  const createDateTime = (day: Date, timeStr: string): Date => {
    const [hours, minutes] = timeStr.split(":").map(Number);
    const date = new Date(day);
    date.setHours(hours, minutes, 0, 0);
    return date;
  };

  // For half‑open intervals, subtract 1 ms from end so that the boundary is exclusive.
  const toExclusiveEnd = (date: Date): Date => {
    return new Date(date.getTime() - 1);
  };

  // ---------------------- CALENDAR DAYS & TIMESLOTS ----------------------
  const days = Array.from({ length: 7 }, (_, i) =>
    addDays(currentWeekStart, i)
  );

  // Build an array of 48 half‑hour intervals (00:00, 00:30, …, 23:30)
  const timeSlots: Date[] = [];
  let currentTime = new Date();
  currentTime.setHours(Number(startHours), Number(startMinutes), 0, 0);
  for (let i = 0; i < endingInterval; i++) {
    timeSlots.push(new Date(currentTime));
    currentTime.setMinutes(currentTime.getMinutes() + 30);
  }

  // ---------------------- COMPUTE NON‑WORKING (BLOCKED) SLOTS ----------------------
  // Compute intervals when the mechanic is not working (based on workingSchedules)
  const computedBlockedSlots: BlockedSlot[] = days.flatMap((day) => {
    const dayOfWeek = day.getDay();
    const schedulesForDay = workingSchedules.filter(
      (ws) => ws.dayOfWeek === dayOfWeek
    );

    const startOfDay = new Date(day);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(day);
    endOfDay.setHours(24, 0, 0, 0);

    if (schedulesForDay.length === 0) {
      return [
        {
          start: startOfDay.toISOString(),
          end: endOfDay.toISOString(),
          type: "booked",
        },
      ];
    }

    schedulesForDay.sort((a, b) => a.startTime.localeCompare(b.startTime));
    const blocks: BlockedSlot[] = [];

    const firstStart = createDateTime(day, schedulesForDay[0].startTime);
    if (firstStart > startOfDay) {
      blocks.push({
        start: startOfDay.toISOString(),
        end: toExclusiveEnd(firstStart).toISOString(),
        type: "booked",
      });
    }
    for (let i = 0; i < schedulesForDay.length - 1; i++) {
      const currentEnd = createDateTime(day, schedulesForDay[i].endTime);
      const nextStart = createDateTime(day, schedulesForDay[i + 1].startTime);
      if (nextStart > currentEnd) {
        blocks.push({
          start: currentEnd.toISOString(),
          end: toExclusiveEnd(nextStart).toISOString(),
          type: "booked",
        });
      }
    }
    const lastEnd = createDateTime(
      day,
      schedulesForDay[schedulesForDay.length - 1].endTime
    );
    if (lastEnd < endOfDay) {
      blocks.push({
        start: lastEnd.toISOString(),
        end: toExclusiveEnd(endOfDay).toISOString(),
        type: "booked",
      });
    }
    return blocks;
  });

  // Merge fetched timeslots (from DB) with computed non‑working intervals.
  const allBlockedSlots: BlockedSlot[] = [
    ...fetchedBlockedSlots,
    ...computedBlockedSlots,
  ];

  // ---------------------- FETCH TIMESLOTS FROM API ----------------------
  useEffect(() => {
    const weekStart = currentWeekStart.toISOString();
    const weekEnd = addDays(currentWeekStart, 7).toISOString();

    fetch(
      `/api/time-slots?weekStart=${weekStart}&weekEnd=${weekEnd}&mechanicId=${mechanicId}`
    )
      .then((res) => res.json())
      .then((data) => {
        const fetched: BlockedSlot[] = data.map((slot: any) => {
          const typeMapping = slot.status === "pending" ? "pending" : "booked";
          return {
            start: slot.startTime,
            end: slot.endTime,
            type: typeMapping,
          };
        });
        setFetchedBlockedSlots(fetched);
      })
      .catch((err) => {
        console.error("Error fetching timeslots", err);
      });
  }, [currentWeekStart, mechanicId]);

  // ---------------------- UTILITY FUNCTIONS ----------------------
  const isSlotStartTime = (time: Date, slot: TimeSlot): boolean => {
    return (
      time.getHours() === slot.start.getHours() &&
      time.getMinutes() === slot.start.getMinutes()
    );
  };

  const hasBookedOverlap = (start: Date, end: Date): boolean => {
    return allBlockedSlots.some(
      (slot) =>
        slot.type === "booked" &&
        areIntervalsOverlapping(
          { start, end },
          { start: parseISO(slot.start), end: parseISO(slot.end) }
        )
    );
  };

  const findOverlappingSlots = (time: Date): TimeSlot[] => {
    return selectedSlots.filter((slot) =>
      isWithinInterval(time, { start: slot.start, end: slot.end })
    );
  };

  // ---------------------- SLOT STATUS DETERMINATION ----------------------
  // IMPORTANT: Check selected slots first so that an overridden booking displays as selected.
  const getSlotStatus = (day: Date, time: Date): SlotStatus => {
    const slotDateTime = new Date(
      day.getFullYear(),
      day.getMonth(),
      day.getDate(),
      time.getHours(),
      time.getMinutes()
    );

    const overlappingSelectedSlots = findOverlappingSlots(slotDateTime);
    if (overlappingSelectedSlots.length > 0) {
      return {
        status: "selected",
        priority: overlappingSelectedSlots[0].priority,
        overlappingSlots: overlappingSelectedSlots.sort(
          (a, b) => a.start.getTime() - b.start.getTime()
        ),
      };
    }

    const pendingInterval = allBlockedSlots.find(
      (slot) =>
        slot.type === "pending" &&
        isWithinInterval(slotDateTime, {
          start: parseISO(slot.start),
          end: parseISO(slot.end),
        })
    );
    if (pendingInterval) return { status: "pending", priority: 0 };

    const bookedInterval = allBlockedSlots.find(
      (slot) =>
        slot.type === "booked" &&
        isWithinInterval(slotDateTime, {
          start: parseISO(slot.start),
          end: parseISO(slot.end),
        })
    );
    if (bookedInterval) return { status: "booked", priority: 0 };

    return { status: "available", priority: 0 };
  };

  // ---------------------- CELL RENDERING ----------------------
  const TimeSlotCell = ({
    status,
    onClick,
    time,
  }: {
    status: SlotStatus;
    onClick: () => void;
    time: Date;
  }) => {
    const hourTime = format(time, "h:mm");
    const amPm = format(time, "a");

    if (status.status === "booked") {
      return (
        <td
          className="py-2 whitespace-nowrap text-sm text-gray-500 border bg-red-100 cursor-not-allowed h-12"
          onClick={onClick}
        >
          <div className="flex items-center justify-center gap-1">
            <span className="text-xs">{hourTime}</span>
            {amPm === "PM" && <span className="text-[0.5rem]">{amPm}</span>}
          </div>
        </td>
      );
    }

    if (status.status === "pending") {
      return (
        <td
          className="py-2 whitespace-nowrap text-sm text-gray-500 border bg-yellow-100 hover:bg-yellow-200 cursor-pointer h-12"
          onClick={onClick}
        >
          <div className="flex items-center justify-center gap-1">
            <span className="text-xs">{hourTime}</span>
            {amPm === "PM" && <span className="text-[0.5rem]">{amPm}</span>}
          </div>
        </td>
      );
    }

    if (status.status === "selected" && status.overlappingSlots) {
      return (
        <td
          className="p-0 whitespace-nowrap text-sm text-gray-500 border cursor-pointer h-12 relative"
          onClick={onClick}
        >
          <div className="absolute inset-0 flex gap-0.5">
            {status.overlappingSlots.map((slot, index) => (
              <div
                key={index}
                className={`flex-1 ${
                  slot.priority === 1
                    ? "bg-green-200 hover:bg-green-300"
                    : "bg-yellow-200 hover:bg-yellow-300"
                }`}
              />
            ))}
          </div>
          <div className="relative flex items-center justify-center gap-1 h-full">
            <span className="text-xs">{hourTime}</span>
            {amPm === "PM" && <span className="text-[0.5rem]">{amPm}</span>}
          </div>
        </td>
      );
    }

    return (
      <td
        className="py-2 whitespace-nowrap text-sm text-gray-500 border bg-white hover:bg-gray-100 cursor-pointer h-12"
        onClick={onClick}
      >
        <div className="flex items-center justify-center gap-1">
          <span className="text-xs">{hourTime}</span>
          {amPm === "PM" && <span className="text-[0.5rem]">{amPm}</span>}
        </div>
      </td>
    );
  };

  // ---------------------- SLOT SELECTION HANDLER ----------------------
  const handleSlotSelection = (
    day: Date,
    time: Date,
    status: SlotStatus
  ): void => {
    // If cell is booked, do nothing.
    if (status.status === "booked") return;

    // Build the clicked slot's DateTime.
    const clickedDateTime = new Date(
      day.getFullYear(),
      day.getMonth(),
      day.getDate(),
      time.getHours(),
      time.getMinutes()
    );
    let effectiveStart = clickedDateTime;
    let intendedEnd = new Date(
      effectiveStart.getTime() + jobDurationHours * 60 * 60 * 1000
    );
    intendedEnd = new Date(intendedEnd.getTime() - 1);

    // Check if the slot is already selected (toggle priority) BEFORE checking overlaps.
    const existingOverlappingSlots = selectedSlots.filter((slot) =>
      areIntervalsOverlapping(
        { start: effectiveStart, end: intendedEnd },
        { start: slot.start, end: slot.end }
      )
    );
    const clickedSlot = existingOverlappingSlots.find((slot) =>
      isSlotStartTime(effectiveStart, slot)
    );
    if (clickedSlot) {
      // Toggle priority without showing warning.
      const updatedSlots = selectedSlots
        .map((slot) => {
          if (slot === clickedSlot) {
            return slot.priority === 1 ? { ...slot, priority: 2 } : null;
          }
          return slot;
        })
        .filter((slot): slot is TimeSlot => slot !== null);
      setSelectedSlots(updatedSlots);
      return;
    }

    // If there is an overlap with a booked (non‑working) interval, show the override warning.
    if (hasBookedOverlap(effectiveStart, intendedEnd)) {
      setPendingBooking({
        start: effectiveStart,
        end: intendedEnd,
        priority: 1,
      });
      setWarningOpen(true);
      return;
    }

    // Otherwise, add the new slot.
    setSelectedSlots([
      ...selectedSlots,
      { start: effectiveStart, end: intendedEnd, priority: 1 },
    ]);
  };

  // ---------------------- WARNING DIALOG HANDLERS ----------------------
  const cancelOverride = () => {
    setPendingBooking(null);
    setWarningOpen(false);
  };

  const confirmOverride = () => {
    if (pendingBooking) {
      setSelectedSlots([...selectedSlots, pendingBooking]);
      setPendingBooking(null);
      setWarningOpen(false);
    }
  };

  // ---------------------- WEEK NAVIGATION ----------------------
  const currentWeekStartToday = startOfWeek(new Date(), { weekStartsOn: 1 });
  const disablePrev =
    currentWeekStart.getTime() <= currentWeekStartToday.getTime();
  const goToPreviousWeek = (): void => {
    if (!disablePrev) {
      setCurrentWeekStart(addDays(currentWeekStart, -7));
    }
  };
  const goToNextWeek = () => {
    setCurrentWeekStart(addDays(currentWeekStart, 7));
  };

  // ---------------------- SAVE SELECTED SLOTS (API CALL) ----------------------
  const submitSelectedSlots = async () => {
    const timeslots: TimeSlotData[] = selectedSlots.map((slot) => ({
      mechanicId,
      estimateId: null,
      type: "estimate",
      priority: slot.priority,
      startTime: slot.start,
      endTime: slot.end,
      status: "pending",
      reason: null,
    }));

    onSave(timeslots);
    onClose();
  };

  // ---------------------- RENDER ----------------------
  return (
    <>
      {/* Alert Dialog for slot selection */}
      <AlertDialog open={isOpen} onOpenChange={onClose}>
        <AlertDialogContent className="max-w-5xl h-[90vh] overflow-y-scroll scrollbar-hide flex flex-col p-0">
          {/* overflow-hidden */}
          <div className="bg-white shadow rounded-lg">
            <div className="p-4 bg-yellow-100 border-b flex items-center justify-between">
              <h2 className="text-xl font-bold">Schedule Preferences</h2>
              <div className="flex space-x-4 items-center">
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full bg-green-500 mr-2"></div>
                  <span>1st</span>
                </div>
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full bg-yellow-400 mr-2"></div>
                  <span>2nd</span>
                </div>
              </div>
            </div>

            <div className="px-4 py-2 flex justify-between items-center bg-gray-50">
              <button
                onClick={goToPreviousWeek}
                className={`p-1 rounded ${
                  disablePrev
                    ? "text-gray-300 cursor-not-allowed"
                    : "hover:bg-gray-300"
                }`}
                disabled={disablePrev}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h3 className="text-lg font-semibold">
                {format(currentWeekStart, "MMM yyyy")}
              </h3>
              <button
                onClick={goToNextWeek}
                className="p-1 rounded hover:bg-gray-300"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    {days.map((day, dayIndex) => (
                      <th
                        key={dayIndex}
                        className="px-2 md:px-6 py-1 bg-gray-50 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        <div>{format(day, "EEEEE")}</div>
                        <div>{format(day, "d")}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {timeSlots.map((time, timeIndex) => (
                    <tr
                      key={timeIndex}
                      className={
                        timeIndex % 2 === 0 ? "bg-white" : "bg-gray-50"
                      }
                    >
                      {days.map((day, dayIndex) => {
                        const slotStatus = getSlotStatus(day, time);
                        return (
                          <TimeSlotCell
                            key={dayIndex}
                            status={slotStatus}
                            onClick={() =>
                              handleSlotSelection(day, time, slotStatus)
                            }
                            time={time}
                          />
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <AlertDialogFooter className="p-3 border-t mb-5 md:mb-0">
            <div className="flex flex-col md:flex-row items-center justify-between w-full gap-3 md:gap-0">
              <div className="text-sm text-muted-foreground">
                {selectedSlots.length} time slots selected
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button
                  variant="theme-blue"
                  onClick={submitSelectedSlots}
                  disabled={selectedSlots.length === 0}
                  className="flex items-center gap-2"
                >
                  <Check className="h-4 w-4" />
                  Submit Schedule
                </Button>
              </div>
            </div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Alert Dialog for override warning */}
      <AlertDialog open={warningOpen} onOpenChange={setWarningOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Override Booking Conflict</AlertDialogTitle>
            <AlertDialogDescription>
              The selected time slot overlaps with a booked or non-working
              period. Do you want to continue booking this slot anyway?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={cancelOverride}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={confirmOverride}>
              Continue Booking
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default MechanicScheduleCalendar;
