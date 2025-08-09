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
import { resetPassword } from "@/lib/actions/auth";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Key, Mail } from "lucide-react";
import { redirectPathIfLogin } from "@/lib/utils";
import { ActionResponse } from "@/types";

const formSchema = z
  .object({
    token: z.string(),
    email: z
      .string()
      .min(1, {
        message: "Email is required.",
      })
      .email("This is not a valid email."),
    password: z.string().min(8, {
      message: "Password must be at least 8 characters.",
    }),
    confirmPassword: z.string().min(8, {
      message: "Confirm Password must be at least 8 characters.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["password"],
  });

export const ResetPasswordForm = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const email = searchParams.get("email") || "";
  const token = searchParams.get("token") || "";

  const { data: session } = useSession();

  useEffect(() => {
    // @ts-expect-error
    const userRole = session?.user?.role;

    if (session?.user && userRole) {
      const redirect = redirectPathIfLogin(userRole);

      router.push(redirect);
    }
  }, [session, router]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: email,
      token: token,
      password: "",
      confirmPassword: "",
    },
  });

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    const response: ActionResponse = await resetPassword(
      values.token,
      values.email,
      values.password
    );

    if (response.success) {
      router.push("/login");
      router.refresh();
      toast.success(response.message);
    } else {
      if (response.link) {
        router.push(response.link);
        router.refresh();
      }
      toast.error(response.message);
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="grid grid-cols-1 w-full gap-5 mt-5"
      >
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem className="w-full">
              {/* <FormLabel>Email Address</FormLabel> */}
              <FormControl>
                <div className="flex items-center border rounded bg-white">
                  <Mail width={20} className="text-gray-300 ml-3" />
                  <Input
                    type="email"
                    placeholder="Email Address"
                    {...field}
                    className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0  bg-transparent shadow-none ring-offset-transparent"
                    readOnly
                    required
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
              {/* <FormLabel>Password</FormLabel> */}
              <FormControl>
                <div className="flex items-center border rounded bg-white">
                  <Key width={20} className="text-gray-300 ml-3" />
                  <Input
                    type="password"
                    placeholder="Your New Password"
                    {...field}
                    className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0  bg-transparent shadow-none ring-offset-transparent"
                    required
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
              {/* <FormLabel>Confirm Password</FormLabel> */}
              <FormControl>
                <div className="flex items-center border rounded bg-white">
                  <Key width={20} className="text-gray-300 ml-3" />
                  <Input
                    type="password"
                    placeholder="Confirm Your Password"
                    {...field}
                    className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0  bg-transparent shadow-none ring-offset-transparent"
                    required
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
            className="w-full"
            disabled={form.formState.isSubmitting}
          >
            Reset Password
          </Button>
        </div>
      </form>
    </Form>
  );
};
