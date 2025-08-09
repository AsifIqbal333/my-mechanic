"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormLabel,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { toast } from "sonner";
import ContentCard from "../content-card";
import { User } from "@/prisma/client";
import { ActionResponse } from "@/types";
import { updateHourlyRate } from "@/lib/actions/auth";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";

const formSchema = z.object({
  hourlyRate: z.string().min(1, {
    message: "This field has to be filled.",
  }),
});

export const HourlyRate = ({
  mechanicRate,
}: {
  mechanicRate: number | null;
}) => {
  const [loading, setLoading] = useRecoilState(loadingState);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      hourlyRate: (mechanicRate ?? "0") as string,
    },
  });

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);

    const response: ActionResponse = await updateHourlyRate(
      Number(values.hourlyRate)
    );
    if (response.success) {
      toast.success(response.message);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  return (
    <ContentCard className="px-4 pb-16">
      <h2 className="text-theme-black text-xl font-semibold pb-2 pt-3">
        Set Your Hourly Rate
      </h2>
      <p className="text-theme-black text-base">
        This allows you to set or update your <b>hourly rate</b> for repair
        jobs. Your hourly rate is the cost you charge per hour of work and will
        be automatically used to calculate the labor cost for all estimates you
        create. Keeping your hourly rate up-to-date ensures accurate and
        consistent estimates for your customers. You can adjust this rate
        anytime to reflect your current pricing.
      </p>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="grid grid-cols-1 w-full gap-5 mt-5"
        >
          <div className="flex flex-col gap-5">
            <FormField
              control={form.control}
              name="hourlyRate"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Hourly Rate</FormLabel>
                  <FormControl>
                    <div className="flex items-center shadow-lg">
                      <span className="ml-2 text-gray-400">$</span>
                      <Input
                        type="number"
                        placeholder="New hourly rate in Dollars"
                        {...field}
                        className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center mt-5 gap-5">
            <Button
              type="submit"
              variant="theme-blue"
              className="px-16 order-1 sm:order-2"
              disabled={form.formState.isSubmitting}
            >
              Update Rate
            </Button>
          </div>
        </form>
      </Form>
    </ContentCard>
  );
};
