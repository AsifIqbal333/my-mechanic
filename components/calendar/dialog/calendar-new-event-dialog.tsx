"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCalendarContext } from "../calendar-context";
import { format } from "date-fns";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { useSession } from "next-auth/react";
import { TimeSlotData } from "@/types";
import { upsertMechanicEvent } from "@/lib/actions/mechanic";
import { toast } from "sonner";

const formSchema = z
  .object({
    title: z.string().min(1, "Title is required"),
    start: z.string(),
    end: z.string(),
    color: z.string(),
  })
  .refine(
    (data) => {
      const start = new Date(data.start);
      const end = new Date(data.end);
      return end >= start;
    },
    {
      message: "End time must be after start time",
      path: ["end"],
    }
  );

export default function CalendarNewEventDialog() {
  const { data: session } = useSession();
  const [loading, setLoading] = useRecoilState(loadingState);
  const { newEventDialogOpen, setNewEventDialogOpen, date, events, setEvents } =
    useCalendarContext();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      start: format(date, "yyyy-MM-dd'T'HH:mm"),
      end: format(date, "yyyy-MM-dd'T'HH:mm"),
      color: "blue",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);

    let endTime = new Date(values.end);
    endTime = new Date(endTime.getTime() - 1);

    const event: TimeSlotData = {
      // @ts-ignore
      mechanicId: session?.user.id,
      estimateId: null,
      type: "activity",
      priority: null,
      startTime: new Date(values.start),
      endTime: endTime,
      status: null,
      reason: values.title,
    };

    const response = await upsertMechanicEvent({
      event,
    });

    if (response.success) {
      if (response.response) {
        const newEvent = {
          id: response.response.id,
          title: values.title,
          start: new Date(values.start),
          end: endTime,
          color: values.color,
        };
        setEvents([...events, newEvent]);
      }

      setNewEventDialogOpen(false);
      form.reset();
      toast.success(response.message);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  return (
    <Dialog open={newEventDialogOpen} onOpenChange={setNewEventDialogOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create event</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-bold">Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Event title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="start"
              render={({ field }) => (
                <FormItem className="">
                  <FormLabel className="font-bold">Start</FormLabel>
                  <FormControl>
                    <DateTimePicker field={field} />
                    {/* <DateTimePickerDemo /> */}
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="end"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-bold">End</FormLabel>
                  <FormControl>
                    <DateTimePicker field={field} />
                    {/* <DateTimePickerDemo /> */}
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end">
              <Button variant="theme-blue" type="submit">
                Create event
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
