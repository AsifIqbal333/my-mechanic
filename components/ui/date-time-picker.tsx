"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DateTimePickerProps {
  field: {
    value: string;
    onChange: (value: string) => void;
  };
}

export function DateTimePicker({ field }: DateTimePickerProps) {
  const [date, setDate] = React.useState<Date>(
    field.value ? new Date(field.value) : new Date()
  );

  // Get the current hours, minutes, and AM/PM
  const hours = date.getHours() % 12 || 12;
  const minutes = date.getMinutes() >= 30 ? 30 : 0;
  const ampm = date.getHours() >= 12 ? "PM" : "AM";

  // Generate hour options (1-12)
  const hourOptions = Array.from({ length: 12 }, (_, i) => i + 1);

  // Generate minute options (0, 30) for 30-minute intervals
  const minuteOptions = [0, 30];

  // AM/PM options
  const ampmOptions = ["AM", "PM"];

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      const newDate = new Date(date);
      newDate.setFullYear(selectedDate.getFullYear());
      newDate.setMonth(selectedDate.getMonth());
      newDate.setDate(selectedDate.getDate());
      setDate(newDate);
      field.onChange(newDate.toISOString());
    }
  };

  const handleHourChange = (value: string) => {
    const newDate = new Date(date);
    const hour = parseInt(value);
    const isPM = newDate.getHours() >= 12;
    newDate.setHours((hour % 12) + (isPM ? 12 : 0));
    setDate(newDate);
    field.onChange(newDate.toISOString());
  };

  const handleMinuteChange = (value: string) => {
    const newDate = new Date(date);
    newDate.setMinutes(parseInt(value));
    setDate(newDate);
    field.onChange(newDate.toISOString());
  };

  const handleAmPmChange = (value: string) => {
    const newDate = new Date(date);
    const currentHours = newDate.getHours();
    const isPM = value === "PM";

    if (isPM && currentHours < 12) {
      newDate.setHours(currentHours + 12);
    } else if (!isPM && currentHours >= 12) {
      newDate.setHours(currentHours - 12);
    }
    setDate(newDate);
    field.onChange(newDate.toISOString());
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !date && "text-muted-foreground"
          )}
          onClick={(e) => {
            // Prevent event from reaching Dialog
            e.stopPropagation();
          }}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {date ? (
            format(date, "MM/dd/yyyy hh:mm aa")
          ) : (
            <span>MM/DD/YYYY hh:mm aa</span>
          )}
        </Button>
      </PopoverTrigger>

      {/*
        Key changes:
        1) side="bottom" => forces popover below the trigger by default
        2) sideOffset={8} => add some spacing so it’s not flush with the trigger
        3) max-w-[95vw] sm:max-w-sm => ensure it’s responsive on small screens
        4) overflow-auto => allows scrolling if popover is tall
      */}
      <PopoverContent
        // side="bottom"
        align="start"
        sideOffset={-70}
        className="z-[99999] w-auto max-w-[95vw] sm:max-w-sm p-0 pointer-events-auto relative overflow-auto"
      >
        <div className="p-2">
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleDateSelect}
            initialFocus
            className="max-w-full"
          />

          {/* Time selector area */}
          <div className="p-3 border-t flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="grid grid-cols-3 gap-2 w-full sm:w-auto">
              {/* Hour Select */}
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Hour</label>
                <Select
                  value={hours.toString()}
                  onValueChange={handleHourChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Hour" />
                  </SelectTrigger>
                  <SelectContent className="z-[99999]" position="popper">
                    {hourOptions.map((hour) => (
                      <SelectItem key={hour} value={hour.toString()}>
                        {hour}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Minute Select */}
              <div>
                <label className="text-xs text-gray-500 mb-1 block">
                  Minute
                </label>
                <Select
                  value={minutes.toString()}
                  onValueChange={handleMinuteChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Minute" />
                  </SelectTrigger>
                  <SelectContent className="z-[99999]" position="popper">
                    {minuteOptions.map((minute) => (
                      <SelectItem key={minute} value={minute.toString()}>
                        {minute.toString().padStart(2, "0")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* AM/PM Select */}
              <div>
                <label className="text-xs text-gray-500 mb-1 block">
                  AM/PM
                </label>
                <Select value={ampm} onValueChange={handleAmPmChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="AM/PM" />
                  </SelectTrigger>
                  <SelectContent className="z-[99999]" position="popper">
                    {ampmOptions.map((period) => (
                      <SelectItem key={period} value={period}>
                        {period}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
