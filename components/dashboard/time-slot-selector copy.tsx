"use client";

import React, { useState, useEffect } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Clock, Calendar as CalendarIcon, Check, X } from "lucide-react";
import { format, addHours, parseISO, isSameDay } from "date-fns";
import { cn, setTimeOfDate } from "@/lib/utils";
import { ActionResponse, SelectedSlots, TimeSlotAvailability } from "@/types";
import { toast } from "sonner";

interface TimeSlotSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  mechanicId: string;
  estimatedHours: number;
  onSave: (selectedSlots: SelectedSlots) => void;
}

interface SelectedTimeSlot {
  // dateTime: Date;
  time: Date;
  priority: 1 | 2;
  endTime: Date;
}

const TimeSlotSelector: React.FC<TimeSlotSelectorProps> = ({
  isOpen,
  onClose,
  mechanicId,
  estimatedHours,
  onSave,
}) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [availableSlots, setAvailableSlots] = useState<TimeSlotAvailability[]>(
    []
  );
  const [selectedSlots, setSelectedSlots] = useState<SelectedTimeSlot[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchAvailableSlots = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/mechanic/available-slots?date=${selectedDate.toISOString()}&mechanicId=${mechanicId}&hours=${estimatedHours}`
        );
        const data: ActionResponse = await response.json();

        if (data.success) {
          // console.log(data.slots);
          setAvailableSlots(data.slots as TimeSlotAvailability[]);
        } else {
          toast.error(data.message);
        }
      } catch (error: any) {
        toast.error("Error fetching slots:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (isOpen && selectedDate) {
      fetchAvailableSlots();
    }
  }, [selectedDate, mechanicId, estimatedHours, isOpen]);

  const handleSlotSelect = (time: Date, endTime: Date) => {
    setSelectedSlots((prev) => {
      const existingSlot = prev.find((slot) => slot.time === time);
      if (existingSlot) {
        // Toggle priority or remove if already priority 2
        if (existingSlot.priority === 1) {
          return prev.map((slot) =>
            slot.time === time ? { ...slot, priority: 2 as const } : slot
          );
        }
        return prev.filter((slot) => slot.time !== time);
      }
      // Add new slot with priority 1
      return [...prev, { time, endTime, priority: 1 }];
    });

    // , dateTime: setTimeOfDate(selectedDate, time)
  };

  const getSlotStatus = (time: Date) => {
    const slot = selectedSlots.find((s) => s.time === time);
    return slot ? slot.priority : null;
  };

  const handleSave = () => {
    const formattedSlots: SelectedSlots = {
      priority1: selectedSlots
        .filter((s) => s.priority === 1)
        .map((s) => {
          return {
            startTime: s.time,
            endTime: s.endTime,
          };
        }),
      priority2: selectedSlots
        .filter((s) => s.priority === 2)
        .map((s) => {
          return {
            startTime: s.time,
            endTime: s.endTime,
          };
        }),
    };
    onSave(formattedSlots);
    onClose();
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-5xl h-[90vh] overflow-y-scroll scrollbar-hide flex flex-col p-0">
        {/* p-6 border-b */}
        <AlertDialogHeader className="">
          {/* <AlertDialogTitle className="text-base md:text-xl text-theme-blue font-semibold leading-none tracking-tight">
            Select Time Slots
          </AlertDialogTitle> */}
          <AlertDialogDescription className="hidden">
            Select available time slots for the repair job. Click multiple times
            to toggle priority.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {/* overflow-hidden */}
        <div className="flex-1 flex flex-col md:flex-row gap-6 px-3 md:px-6 overflow-y-scroll scrollbar-hide">
          {/* Calendar Section */}
          <div className="md:w-[350px] flex flex-col gap-4">
            <div className="p-4 bg-muted rounded-lg order-last md:order-first">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                disabled={(date) => date < new Date()}
                className="rounded-md"
              />
            </div>

            <div className="space-y-2 order-first md:order-last">
              <h4 className="font-medium">Legend</h4>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="bg-green-50">
                  Priority 1
                </Badge>
                <Badge variant="outline" className="bg-blue-50">
                  Priority 2
                </Badge>
                <Badge variant="outline" className="bg-yellow-50">
                  Pending
                </Badge>
              </div>
            </div>
          </div>

          {/* Time Slots Section */}
          <div className="flex-1 flex flex-col">
            <h3 className="font-medium mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Available Time Slots
            </h3>

            <ScrollArea className="flex-1">
              <div className="grid gap-2 pr-4">
                {isLoading ? (
                  <div className="flex items-center justify-center h-40">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  availableSlots.map((slot) => {
                    const startTime = parseISO(slot.startTime);
                    // const endTime = addHours(startTime, estimatedHours);
                    const endTime = parseISO(slot.endTime);
                    const status = getSlotStatus(slot.start);

                    return (
                      <button
                        key={slot.startTime}
                        onClick={() =>
                          !slot.isPending &&
                          handleSlotSelect(slot.start, slot.end)
                        }
                        disabled={!slot.isAvailable || slot.isPending}
                        className={cn(
                          "w-full p-2 rounded-lg border transition-all",
                          "focus:outline-none focus:ring-0",
                          "disabled:opacity-50 disabled:cursor-not-allowed",
                          "flex items-center justify-between",
                          slot.isPending && "bg-yellow-50 border-yellow-200",
                          status === 1 && "bg-green-50 border-green-200",
                          status === 2 && "bg-blue-50 border-blue-200",
                          !status && !slot.isPending && "hover:bg-muted/50"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">
                            {format(slot.start, "h:mm a")} -{" "}
                            {format(slot.end, "h:mm a")}
                          </span>
                        </div>

                        {status && (
                          <Badge variant="outline" className="ml-2">
                            Priority {status}
                          </Badge>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </ScrollArea>
          </div>
        </div>

        <AlertDialogFooter className="p-3 border-t">
          <div className="flex flex-col md:flex-row items-center justify-between w-full gap-3 md:gap-0">
            <div className="text-sm text-muted-foreground">
              {selectedSlots.length} time slots selected
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={selectedSlots.length === 0}
                className="flex items-center gap-2"
              >
                <Check className="h-4 w-4" />
                Save Selections
              </Button>
            </div>
          </div>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default TimeSlotSelector;
