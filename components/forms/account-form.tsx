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
import { useState } from "react";
import { updateUser } from "@/lib/actions/auth";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";

const formSchema = z.object({
  name: z.string().min(1, {
    message: "This field has to be filled.",
  }),
  username: z
    .string()
    .min(5, {
      message: "username must be at least 5 characters.",
    })
    .max(30, { message: "username must be at most 30 characters long." })
    .regex(/^[a-zA-Z0-9_-]+$/, {
      message:
        "username can only contain letters, numbers, underscores, or hyphens (no spaces allowed).",
    }),
  email: z.string().email().min(1, {
    message: "This field has to be filled.",
  }),
  phone: z.string().min(1, {
    message: "This field has to be filled.",
  }),
});

export const AccountForm = ({ user }: { user: User | null }) => {
  const [loading, setLoading] = useRecoilState(loadingState);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: user?.name ?? "",
      username: user?.username ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
    },
  });

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);

    const response: ActionResponse = await updateUser(values, user?.id!);
    if (response.success) {
      toast.success(response.message);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  return (
    <ContentCard className="px-4 pb-16">
      <h2 className="text-theme-black text-xl font-semibold mb-5 pt-3">
        Profile
      </h2>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="grid grid-cols-1 w-full gap-5 mt-5"
        >
          <div className="flex flex-col gap-5">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="Full Name"
                      {...field}
                      className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0 shadow-lg"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="Username"
                      {...field}
                      className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0 shadow-lg"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
                      className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0 shadow-lg"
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
                      className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0 shadow-lg"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center mt-10 gap-5">
            <Button
              type="submit"
              variant="theme-blue"
              className="px-16 order-1 sm:order-2"
              disabled={form.formState.isSubmitting}
            >
              Save Changes
            </Button>
          </div>
        </form>
      </Form>
    </ContentCard>
  );
};
