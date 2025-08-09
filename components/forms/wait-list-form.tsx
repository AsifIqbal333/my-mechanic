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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ActionResponse } from "@/types";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { addToWaitList } from "@/lib/actions/garage";
import ContentCard from "../content-card";

const formSchema = z.object({
  name: z
    .string()
    .min(1, {
      message: "This field has to be filled.",
    })
    .max(30, { message: "garage name must be at most 30 characters long." }),
  email: z.string().email().min(1, {
    message: "This field has to be filled.",
  }),
  phone: z.string().min(1, {
    message: "This field has to be filled.",
  }),
  deviceType: z.string().min(1, {
    message: "This field has to be filled.",
  }),
  userId: z.string().min(1, {
    message: "This field has to be filled.",
  }),
});

export const WaitListForm = ({ userId }: { userId: string }) => {
  const [loading, setLoading] = useRecoilState(loadingState);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userId: userId,
      name: "",
      email: "",
      phone: "",
      deviceType: "",
    },
  });

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);

    const response: ActionResponse = await addToWaitList(values);
    if (response.success) {
      toast.success(response.message);
      form.reset();
    } else {
      toast.error(response.message);
    }

    setLoading(false);

    setInterval(() => {
      window.location.reload();
    }, 3000);
  }

  return (
    <div className="max-w-3xl mx-auto mt-8">
      <ContentCard className="px-4 pb-8">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid grid-cols-1 gap-5"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input type="text" placeholder="Your name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="Email Address"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Phone Number"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="deviceType"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Device Type</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your device type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="iPhone">iPhone</SelectItem>
                      <SelectItem value="Android">Android</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex flex-col sm:flex-row items-center justify-center mt-5 gap-5">
              <Button
                type="submit"
                variant="theme-blue"
                className="px-16 order-1 sm:order-2"
                disabled={form.formState.isSubmitting}
              >
                Submit Request
              </Button>
            </div>
          </form>
        </Form>
      </ContentCard>
    </div>
  );
};
