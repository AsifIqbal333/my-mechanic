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
import { queryState } from "@/atoms/query";
import { useSession } from "next-auth/react";

interface PageProps {
  setStep?: any;
  action: () => void;
}

const formSchema = z.object({
  email: z.string().email().min(1, {
    message: "email is required",
  }),
  // phone: z.string().min(9, {
  //   message: "phone number is required",
  // }),
});

export default function ContactForm({ setStep, action }: PageProps) {
  const [query, setQuery] = useRecoilState(queryState);
  const { data: session } = useSession();

  // 1. Define your form.
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email:
        query.email !== ""
          ? query.email
          : session && session.user
          ? session.user.email!
          : "",
      // phone: query.phone,
    },
  });

  // 2. Define a submit handler.
  function onSubmit(values: z.infer<typeof formSchema>) {
    // Do something with the form values.
    setQuery((prev) => ({ ...prev, ...values }));

    action();
  }

  return (
    <div className="p-3 rounded-md pb-6 w-full md:w-[75%]">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="Email Address" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {/* <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone Number</FormLabel>
                <FormControl>
                  <Input placeholder="Phone Number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          /> */}

          <div className="text-center">
            <Button type="submit" variant="theme-blue" className="h-9 px-10">
              Get Started
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
