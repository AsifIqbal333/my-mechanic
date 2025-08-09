"use client";

import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const formSchema = z.object({
  mileage: z.string().min(1, {
    message: "mileag field is required",
  }),
});

export default function Mileage({
  returnStep,
  successAction,
  defaultValue,
}: {
  returnStep?: () => void;
  successAction?: (value: string) => void;
  defaultValue?: string;
}) {
  // 1. Define your form.
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      mileage: defaultValue ?? "",
    },
  });

  // 2. Define a submit handler.
  function onSubmit(values: z.infer<typeof formSchema>) {
    successAction && successAction(String(values.mileage));
  }
  return (
    <>
      <div className="p-3 rounded-md pb-6 w-full md:w-[80%]">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="mileage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Approx. Mileage</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Please enter approx. mileage"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="text-center">
              <Button type="submit" variant="theme-blue" className="h-9 px-10">
                Continue
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </>
  );
}
