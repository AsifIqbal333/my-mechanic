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
import { TimeSlot } from "@/prisma/client";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { selectTimeSlot } from "@/lib/actions/common";

interface SlotSelectionProps {
  isOpen: boolean;
  onClose: () => void;
  timeSlots: TimeSlot[];
}

interface SelectedTimeSlot {
  // dateTime: Date;
  time: Date;
  priority: 1 | 2;
  endTime: Date;
}

const SlotSelection: React.FC<SlotSelectionProps> = ({
  isOpen,
  onClose,
  timeSlots,
}) => {
  timeSlots = timeSlots.sort(
    // @ts-ignore
    (a: TimeSlot, b: TimeSlot) => a.startTime - b.startTime
  );
  const [loading, setLoading] = useRecoilState(loadingState);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [availableSlots, setAvailableSlots] = useState<TimeSlotAvailability[]>(
    []
  );
  const [selectedSlots, setSelectedSlots] = useState<SelectedTimeSlot[]>([]);

  const handleSave = async () => {
    if (!slotId) {
      toast.error("Please select a time slot");
      return;
    }
    setLoading(true);

    const slot = timeSlots.find((s) => s.id === slotId) as TimeSlot;

    const response = await selectTimeSlot({
      estimateId: slot.estimateId!,
      slotId,
    });

    setLoading(false);

    if (response.success) {
      toast.success("Time slot selected successfully.");
      onClose();
    } else {
      toast.error(response.message);
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-3xl h-[90vh] overflow-y-scroll scrollbar-hide flex flex-col p-0">
        <AlertDialogHeader className="p-6 border-b">
          <AlertDialogTitle className="text-base md:text-xl text-theme-blue font-semibold leading-none tracking-tight">
            Select Time Slot
          </AlertDialogTitle>
          <AlertDialogDescription>
            Select available time slot for the repair job.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {/* overflow-hidden */}
        <div className="flex-1 flex flex-col md:flex-row gap-6 px-3 md:px-6 overflow-y-scroll scrollbar-hide">
          {/* Time Slots Section */}
          <div className="flex-1 flex flex-col">
            <h3 className="font-medium mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Available Time Slots
            </h3>

            <ScrollArea className="flex-1">
              <div className="grid gap-2 pr-4">
                {loading ? (
                  <div className="flex items-center justify-center h-40">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  timeSlots.map((slot) => {
                    return (
                      <button
                        key={slot.id}
                        onClick={() => setSlotId(slot.id)}
                        className={cn(
                          "w-full p-2 rounded-lg border transition-all",
                          "focus:outline-none focus:ring-0",
                          "disabled:opacity-50 disabled:cursor-not-allowed",
                          "flex items-center justify-between",
                          slot.id === slotId && "bg-green-200 border-green-200"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <p className="font-normal">
                            <span className="font-semibold pr-2">
                              {format(slot.startTime, "MM/dd/yy")}
                            </span>
                            <span className="font-semibold pr-2">
                              {format(slot.startTime, "EEE")}
                            </span>
                            <span className="font-semibold">
                              {format(slot.startTime, "h:mm a")}
                            </span>{" "}
                            - <small>{format(slot.endTime, "h:mm a")}</small>
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center w-full gap-3 md:gap-0 mt-6 md:mt-10 mb-5">
                <div className="flex gap-2">
                  <Button variant="outline" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button
                    variant="theme-blue"
                    onClick={handleSave}
                    disabled={!slotId}
                    className="flex items-center gap-2"
                  >
                    <Check className="h-4 w-4" />
                    Confirm Appointment
                  </Button>
                </div>
              </div>
            </ScrollArea>
          </div>
        </div>

        {/* <AlertDialogFooter className="p-3 border-t">
          
        </AlertDialogFooter> */}
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default SlotSelection;
