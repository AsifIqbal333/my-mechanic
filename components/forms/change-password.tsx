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
import { updateUserPassword } from "@/lib/actions/auth";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";

const formSchema = z
  .object({
    password: z.string().min(8, {
      message: "password must be at least 8 characters.",
    }),
    confirmPassword: z.string().min(8, {
      message: "Confirm Password must be at least 8 characters.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["password"],
  });

export const ChangePasswordForm = ({ user }: { user: User | null }) => {
  const [loading, setLoading] = useRecoilState(loadingState);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);

    const response: ActionResponse = await updateUserPassword(
      values.password,
      user?.id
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
      <h2 className="text-theme-black text-xl font-semibold mb-5 pt-3">
        Change Password
      </h2>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="grid grid-cols-1 w-full gap-5 mt-5"
        >
          <div className="flex flex-col gap-5">
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Password"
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
              name="confirmPassword"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Confirm Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Confirm Password"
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
              Change Password
            </Button>
          </div>
        </form>
      </Form>
    </ContentCard>
  );
};
