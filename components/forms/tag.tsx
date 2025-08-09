"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useRecoilState } from "recoil";
import { vehicleState } from "@/atoms/vehicle";
import { queryState } from "@/atoms/query";
import { addVehicle } from "@/lib/actions/common";
import { toast } from "sonner";
import PleaseWait from "../please-wait";

interface PageProps {
  setStep?: any;
  action?: () => void;
}

const formSchema = z.object({
  tag: z.string().min(1, {
    message: "tag is required",
  }),
  state: z
    .string()
    .min(1, {
      message: "state code is required",
    })
    .max(2, {
      message: "state code is 2 digits",
    }),
});

export default function TagForm({ setStep, action }: PageProps) {
  const [vehicle, setVehicle] = useRecoilState(vehicleState);
  const [query] = useRecoilState(queryState);

  // 1. Define your form.
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tag: vehicle.tag,
      state: vehicle.state,
    },
  });

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    // add vehicle info to database
    const vehicleInfo = await addVehicle({
      tag: values.tag,
      state: values.state,
      queryId: query.queryId,
    });

    if (vehicleInfo.success) {
      // @ts-ignore
      setVehicle((prev) => ({
        ...prev,
        tag: values.tag,
        state: values.state,
        vehicleId: vehicleInfo.id as string,
        type: "tag",
      }));

      action && action();
    } else {
      toast.error(vehicleInfo.message);
    }
  }

  return (
    <div className="p-3 rounded-md pb-6 w-full">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="w-full md:w-[50%]">
              <FormField
                control={form.control}
                name="tag"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input type="text" placeholder="TAG" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="w-full md:w-[50%]">
              <FormField
                control={form.control}
                name="state"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder="State" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="text-center">
            <Button
              type="submit"
              variant="theme-blue"
              className="h-9 px-10"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? (
                <PleaseWait />
              ) : (
                "Click to continue"
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
