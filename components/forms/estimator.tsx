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
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Key, Mail, Phone, User } from "lucide-react";

import { ActionResponse, Estimator } from "@/types";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { upsertEstimator } from "@/lib/actions/common";

const formSchema = z.object({
  name: z.string().min(5, {
    message: "name must be at least 5 characters.",
  }),
  email: z
    .string()
    .min(1, {
      message: "This field has to be filled.",
    })
    .email("This is not a valid email."),
  phone: z.string(),
  password: z.string(),
  confirmPassword: z.string(),
});

export const EstimatorForm = (props: Estimator) => {
  const router = useRouter();
  const { data: session } = useSession();
  const [loading, setLoading] = useRecoilState(loadingState);
  const [estimator, setEstimator] = useState<Estimator>(props);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: estimator.name ?? "",
      email: estimator.email ?? "",
      phone: estimator.phone ?? "",
      password: "",
      confirmPassword: "",
    },
  });

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (
      (values.password !== "" || values.confirmPassword !== "") &&
      values.password !== values.confirmPassword
    ) {
      form.setError("password", {
        type: "custom",
        message: "Passwords do not match.",
      });
      return;
    }

    setLoading(true);

    const response: ActionResponse = await upsertEstimator({
      ...values,
      mechanicId: estimator.mechanicId,
      id: estimator.id,
    });
    if (response.success) {
      // @ts-ignore
      setEstimator((prev) => ({ ...prev, id: response.id! }));
      toast.success("Estimator successfully updated!");
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 mt-5">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="w-full">
              <FormLabel>Estimator Name</FormLabel>
              <FormControl>
                <div className="flex items-center border rounded bg-white">
                  <User width={20} className="text-gray-300 ml-3" />
                  <Input
                    placeholder="Estimator Name"
                    {...field}
                    className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0  bg-transparent shadow-none ring-offset-transparent"
                  />
                </div>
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
              <FormLabel>Estimator Email Address</FormLabel>
              <FormControl>
                <div className="flex items-center border rounded bg-white">
                  <Mail width={20} className="text-gray-300 ml-3" />
                  <Input
                    type="email"
                    placeholder="Email Address"
                    {...field}
                    className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0  bg-transparent shadow-none ring-offset-transparent"
                  />
                </div>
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
              <FormLabel>Estimator Phone Number</FormLabel>
              <FormControl>
                <div className="flex items-center border rounded bg-white">
                  <Phone width={20} className="text-gray-300 ml-3" />
                  <Input
                    type="text"
                    placeholder="Phone Number"
                    {...field}
                    className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0  bg-transparent shadow-none ring-offset-transparent"
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem className="w-full">
              <FormLabel>Password</FormLabel>
              <FormControl>
                <div className="flex items-center border rounded bg-white">
                  <Key width={20} className="text-gray-300 ml-3" />
                  <Input
                    type="password"
                    placeholder="Your Password"
                    {...field}
                    className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0  bg-transparent shadow-none ring-offset-transparent"
                  />
                </div>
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
                <div className="flex items-center border rounded bg-white">
                  <Key width={20} className="text-gray-300 ml-3" />
                  <Input
                    type="password"
                    placeholder="Confirm Password"
                    {...field}
                    className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0  bg-transparent shadow-none ring-offset-transparent"
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="text-center">
          <Button
            type="submit"
            variant="theme-blue"
            className="px-10"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? "Please wait..." : "Save"}
          </Button>
        </div>
      </form>
    </Form>
  );
};
