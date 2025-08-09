import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import chalk from "chalk";
import prisma from "@/lib/prisma";
import { TimeSlotAvailability, TimeSlotWithEstimate } from "@/types";
// import {
//   addHours,
//   format,
//   parse,
//   isWithinInterval,
//   addMinutes,
// } from "date-fns";
import { format } from "date-fns";
import { TimeSlot } from "@/prisma/client";

export async function GET(request: NextRequest) {
  const mechanicId: string = request.nextUrl.searchParams.get("mechanicId")!;
  const selectedDate: Date = new Date(
    request.nextUrl.searchParams.get("date")!
  );
  const estimatedHours: number = Number(
    request.nextUrl.searchParams.get("hours")!
  );

  try {
    // Get mechanic's schedule for the day
    const dayOfWeek = selectedDate.getDay();
    // console.log(dayOfWeek);

    const workingSchedule = await prisma.workingSchedule.findFirst({
      where: {
        mechanicId,
        dayOfWeek,
      },
    });

    // If no working schedule exists for that day, return an empty list.
    if (!workingSchedule) {
      return NextResponse.json({ success: true, slots: [] });
    }

    // Convert working schedule start/end times to Date objects on the selected date.
    const workingStart = combineDateWithTime(
      selectedDate,
      workingSchedule.startTime
    );
    const workingEnd = combineDateWithTime(
      selectedDate,
      workingSchedule.endTime
    );

    // console.log(chalk.green("Working Start: " + workingStart));
    // console.log(chalk.yellow("Working End: " + workingEnd));

    // Generate candidate slots in 30-minute increments.
    const candidateSlots: {
      start: Date;
      end: Date;
      startTime: string;
      endTime: string;
      isAvailable: boolean;
      isPending: boolean;
    }[] = [];
    const incrementMinutes = 30;
    let currentStart = new Date(workingStart);
    // console.log(chalk.yellow("currentStart: " + currentStart));

    // Ensure that candidate start time plus the required duration is within working hours.
    while (addHours(currentStart, estimatedHours) <= workingEnd) {
      // const start = new Date(currentStart);
      const end = addHours(currentStart, estimatedHours);
      candidateSlots.push({
        start: currentStart,
        end,
        startTime: format(currentStart, "HH:mm"),
        endTime: format(end, "HH:mm"),
        isAvailable: true,
        isPending: false,
      });
      currentStart = new Date(
        currentStart.getTime() + incrementMinutes * 60 * 1000
      );
    }

    // Define the start and end of the selected day.
    const startOfDay = new Date(selectedDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(selectedDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Retrieve all existing time slots (jobs & extra activities) for that mechanic on the selected day.
    const existingSlots = await prisma.timeSlot.findMany({
      where: {
        mechanicId,
        startTime: { gte: startOfDay, lt: endOfDay },
      },
    });

    // Filter the candidate slots based on conflicts.
    const availableSlots = candidateSlots.filter((slot) => {
      let hasAcceptedConflict = false;
      let hasPendingConflict = false;

      for (const existing of existingSlots) {
        // Convert stored DateTimes to Date objects.
        const existingStart = new Date(existing.startTime);
        const existingEnd = new Date(existing.endTime);

        // For accepted jobs or blocked activities, any overlap blocks the candidate slot.
        if (existing.type === "activity" || existing.status === "accepted") {
          if (timesOverlap(slot.start, slot.end, existingStart, existingEnd)) {
            hasAcceptedConflict = true;
            break;
          }
        }

        // For pending jobs, note the conflict but still allow the candidate.
        if (existing.status === "pending" && existing.type === "estimate") {
          if (timesOverlap(slot.start, slot.end, existingStart, existingEnd)) {
            hasPendingConflict = true;
          }
        }
      }

      if (hasAcceptedConflict) return false;

      // If a pending conflict exists, mark the candidate slot.
      slot.isPending = hasPendingConflict;
      slot.isAvailable = !hasPendingConflict;
      return true;
    });

    // console.log(availableSlots);

    return NextResponse.json({ success: true, slots: availableSlots });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

/**
 * Combines a date and a time string ("HH:mm") to create a Date object.
 */
function combineDateWithTime(date: Date, timeStr: string): Date {
  const [hours, minutes] = timeStr.split(":").map(Number);
  const newDate = new Date(date);
  newDate.setHours(hours, minutes, 0, 0);
  return newDate;
}

/**
 * Returns a new Date with the specified number of hours added.
 */
function addHours(date: Date, hours: number): Date {
  return new Date(date.getTime() + hours * 60 * 60 * 1000);
}

/**
 * Checks if two time ranges overlap.
 */
function timesOverlap(
  start1: Date,
  end1: Date,
  start2: Date,
  end2: Date
): boolean {
  return start1 < end2 && end1 > start2;
}
