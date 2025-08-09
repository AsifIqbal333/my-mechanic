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
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { upsertSetting } from "@/lib/actions/admin";
import { ActionResponse } from "@/types";
import { toast } from "sonner";

const formSchema = z.object({
  key: z.string().min(1),
  value: z.string().min(1, {
    message: "emails field is required",
  }),
});

export default function CopyEmailForm({
  defaultValue,
}: {
  defaultValue?: string;
}) {
  const [loading, setLoading] = useRecoilState(loadingState);
  // 1. Define your form.
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      key: "copy-email",
      value: defaultValue ?? "",
    },
  });

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    const response: ActionResponse = await upsertSetting(
      values.key,
      values.value
    );

    if (response.success) {
      toast.success("Copy email list updated successfully!");
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }
  return (
    <>
      <div className="p-3 rounded-md pb-6 w-full md:w-[80%]">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="value"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input type="text" placeholder="Email Address" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="text-center">
              <Button type="submit" variant="theme-blue" className="h-9 px-10">
                Save
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </>
  );
}
