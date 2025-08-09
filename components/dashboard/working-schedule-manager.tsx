"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Clock, Save, Plus, Trash } from "lucide-react";
import { updateSchedule } from "@/lib/actions/mechanic";
import { toast } from "sonner";
import { ActionResponse, FormattedSchedule } from "@/types";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";

type TimeOption = {
  value: string;
  label: string;
};

type TimeSlot = {
  id: string;
  startTime: string;
  endTime: string;
};

type DaySchedule = {
  id: number;
  name: string;
  enabled: boolean;
  timeSlots: TimeSlot[];
};

interface WorkingHoursManagerProps {
  mechanicId: string;
  initialSchedule: {
    [key: number]: {
      enabled: boolean;
      timeSlots: {
        id: string;
        startTime: string;
        endTime: string;
      }[];
    };
  };
  isGarage?: boolean;
}

const DAYS: Array<{ id: number; name: string }> = [
  { id: 0, name: "Sunday" },
  { id: 1, name: "Monday" },
  { id: 2, name: "Tuesday" },
  { id: 3, name: "Wednesday" },
  { id: 4, name: "Thursday" },
  { id: 5, name: "Friday" },
  { id: 6, name: "Saturday" },
];

const TIME_OPTIONS: TimeOption[] = Array.from({ length: 48 }).map((_, i) => {
  const hour = Math.floor(i / 2);
  const minute = i % 2 === 0 ? "00" : "30";
  const ampm = hour >= 12 ? "PM" : "AM";
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return {
    value: `${hour.toString().padStart(2, "0")}:${minute}`,
    label: `${displayHour}:${minute} ${ampm}`,
  };
});

// Generate a unique ID for new time slots
const generateId = () =>
  `slot_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

const WorkingScheduleManager = ({
  mechanicId,
  initialSchedule,
  isGarage = false,
}: WorkingHoursManagerProps) => {
  const [loading, setLoading] = useRecoilState(loadingState);

  // Transform the initial schedule into the new format
  const transformInitialSchedule = () => {
    return DAYS.map((day) => {
      const daySchedule = initialSchedule[day.id] || {
        enabled: false,
        timeSlots: [],
      };

      // If there are no time slots but the day is enabled, create a default slot
      if (daySchedule.enabled && daySchedule.timeSlots.length === 0) {
        return {
          ...day,
          enabled: true,
          timeSlots: [
            {
              id: generateId(),
              // startTime: initialSchedule[day.id]?.startTime || "09:00",
              // endTime: initialSchedule[day.id]?.endTime || "17:00",
              startTime: "09:00",
              endTime: "17:00",
            },
          ],
        };
      }

      // Otherwise use the existing slots or create an empty array
      return {
        ...day,
        enabled: daySchedule.enabled,
        timeSlots:
          daySchedule.timeSlots.length > 0 ? daySchedule.timeSlots : [],
      };
    });
  };

  const [schedule, setSchedule] = useState<DaySchedule[]>(
    transformInitialSchedule()
  );

  const handleToggleDay = (dayId: number) => {
    setSchedule((prev) =>
      prev.map((day) => {
        if (day.id === dayId) {
          // If enabling a day with no slots, add a default time slot
          if (!day.enabled && day.timeSlots.length === 0) {
            return {
              ...day,
              enabled: true,
              timeSlots: [
                {
                  id: generateId(),
                  startTime: "09:00",
                  endTime: "17:00",
                },
              ],
            };
          }
          // Otherwise just toggle the enabled status
          return { ...day, enabled: !day.enabled };
        }
        return day;
      })
    );
  };

  const handleTimeChange = (
    dayId: number,
    slotId: string,
    field: "startTime" | "endTime",
    value: string
  ) => {
    setSchedule((prev) =>
      prev.map((day) => {
        if (day.id === dayId) {
          const updatedSlots = day.timeSlots.map((slot) =>
            slot.id === slotId ? { ...slot, [field]: value } : slot
          );
          return { ...day, timeSlots: updatedSlots };
        }
        return day;
      })
    );
  };

  const addTimeSlot = (dayId: number) => {
    setSchedule((prev) =>
      prev.map((day) => {
        if (day.id === dayId) {
          // Calculate a reasonable start/end time for the new slot
          const lastSlot = day.timeSlots[day.timeSlots.length - 1];
          let startTime = "09:00";
          let endTime = "17:00";

          if (lastSlot) {
            // Try to add a new slot after the last one with 1 hour gap
            const [lastEndHour, lastEndMinute] = lastSlot.endTime
              .split(":")
              .map(Number);
            let newStartHour = lastEndHour + 1;

            if (newStartHour < 23) {
              startTime = `${newStartHour
                .toString()
                .padStart(2, "0")}:${lastEndMinute
                .toString()
                .padStart(2, "0")}`;
              endTime = `${Math.min(newStartHour + 2, 23)
                .toString()
                .padStart(2, "0")}:${lastEndMinute
                .toString()
                .padStart(2, "0")}`;
            }
          }

          return {
            ...day,
            timeSlots: [
              ...day.timeSlots,
              {
                id: generateId(),
                startTime,
                endTime,
              },
            ],
          };
        }
        return day;
      })
    );
  };

  const removeTimeSlot = (dayId: number, slotId: string) => {
    setSchedule((prev) =>
      prev.map((day) => {
        if (day.id === dayId) {
          // Remove the specific time slot
          const updatedSlots = day.timeSlots.filter(
            (slot) => slot.id !== slotId
          );

          // If removing the last slot, disable the day
          if (updatedSlots.length === 0) {
            return { ...day, enabled: false, timeSlots: [] };
          }

          return { ...day, timeSlots: updatedSlots };
        }
        return day;
      })
    );
  };

  const handleSave = async () => {
    setLoading(true);

    // Convert schedule to the format expected by the server action
    const formattedSchedule: FormattedSchedule[] = schedule.flatMap((day) => {
      if (!day.enabled) {
        return [];
      }

      return day.timeSlots.map((slot, index) => ({
        dayOfWeek: day.id,
        startTime: slot.startTime,
        endTime: slot.endTime,
        slotOrder: index,
      }));
    });

    const response: ActionResponse = await updateSchedule(
      mechanicId,
      formattedSchedule
    );

    if (response.success) {
      toast.success(response.message);
    } else {
      // toast.error(response.message);
      toast.error("Failed to update schedule. Please try again.");
    }

    setLoading(false);
  };

  const handleCopyToPreviousDay = (dayId: number) => {
    if (dayId === 0) return; // Can't copy to Sunday as it's first

    setSchedule((prev) =>
      prev.map((day) =>
        day.id === dayId
          ? {
              ...day,
              enabled: prev[dayId - 1].enabled,
              timeSlots: [
                ...prev[dayId - 1].timeSlots.map((slot) => ({
                  ...slot,
                  id: generateId(),
                })),
              ],
            }
          : day
      )
    );
  };

  // Check for overlapping time slots in a day
  const hasOverlappingSlots = (dayId: number) => {
    const day = schedule.find((d) => d.id === dayId);
    if (!day || day.timeSlots.length <= 1) return false;

    const slots = [...day.timeSlots].sort((a, b) =>
      a.startTime.localeCompare(b.startTime)
    );

    for (let i = 0; i < slots.length - 1; i++) {
      if (slots[i].endTime > slots[i + 1].startTime) {
        return true;
      }
    }

    return false;
  };

  return (
    <div className="space-y-6 mt-5">
      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="space-y-2 md:space-y-4">
            {schedule.map((day, index) => (
              <div
                key={day.id}
                className={`space-y-2 md:space-y-3 ${
                  index !== schedule.length - 1 ? "pb-3 border-b" : ""
                }`}
              >
                {/* Day Header Section */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={day.enabled}
                      onCheckedChange={() => handleToggleDay(day.id)}
                    />
                    <span className="font-medium">{day.name}</span>
                    {hasOverlappingSlots(day.id) && (
                      <span className="text-red-500 text-sm">
                        Warning: Overlapping time slots
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {index > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopyToPreviousDay(day.id)}
                        title="Copy previous day's hours"
                      >
                        Copy {DAYS[day.id - 1].name}
                      </Button>
                    )}

                    {/* {day.enabled && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addTimeSlot(day.id)}
                        className="flex items-center gap-1"
                      >
                        <Plus className="h-4 w-4" />
                        Add Slot
                      </Button>
                    )} */}
                  </div>
                </div>

                {/* Time Slots Section */}
                {day.enabled ? (
                  <div className="space-y-3">
                    {day.timeSlots.map((slot, slotIndex) => (
                      <div
                        key={slot.id}
                        className="flex flex-col md:flex-row gap-2 md:gap-5 md:items-center p-3 bg-gray-50 rounded-md"
                      >
                        <div className="md:hidden flex items-center justify-between">
                          <div className="font-medium text-gray-500">
                            #{slotIndex + 1}
                          </div>
                          <div className="">
                            {day.timeSlots.length > 1 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeTimeSlot(day.id, slot.id)}
                                className="text-red-500 hover:text-red-700"
                              >
                                <Trash className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                        {!isGarage && (
                          <div className="hidden md:block font-medium text-gray-500">
                            #{slotIndex + 1}
                          </div>
                        )}

                        <div className="flex-1 flex items-center gap-2">
                          <Clock className="h-8 w-8 md:h-10 md:w-10 text-muted-foreground" />
                          <Select
                            value={slot.startTime}
                            onValueChange={(value) =>
                              handleTimeChange(
                                day.id,
                                slot.id,
                                "startTime",
                                value
                              )
                            }
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {TIME_OPTIONS.map((time) => (
                                <SelectItem key={time.value} value={time.value}>
                                  {time.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          <span className="text-muted-foreground">to</span>

                          <Select
                            value={slot.endTime}
                            onValueChange={(value) =>
                              handleTimeChange(
                                day.id,
                                slot.id,
                                "endTime",
                                value
                              )
                            }
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {TIME_OPTIONS.map((time) => (
                                <SelectItem
                                  key={time.value}
                                  value={time.value}
                                  disabled={time.value <= slot.startTime}
                                >
                                  {time.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="hidden md:flex justify-end">
                          {day.timeSlots.length > 1 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeTimeSlot(day.id, slot.id)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                    {!isGarage && (
                      <div className="flex justify-end">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => addTimeSlot(day.id)}
                          className="flex items-center gap-1"
                        >
                          <Plus className="h-4 w-4" />
                          Add Slot
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-muted-foreground italic">Closed</div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-center">
        <Button
          variant="theme-blue"
          onClick={handleSave}
          disabled={
            loading ||
            schedule.some((day) => day.enabled && hasOverlappingSlots(day.id))
          }
          className="flex items-center gap-2"
        >
          <Save className="h-4 w-4" />
          {loading ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
};

export default WorkingScheduleManager;
