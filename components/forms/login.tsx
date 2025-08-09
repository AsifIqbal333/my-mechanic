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
import Link from "next/link";
import { SignInResponse, signIn } from "next-auth/react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Key, Mail } from "lucide-react";
import { redirectPathIfLogin } from "@/lib/utils";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";

const formSchema = z.object({
  email: z.string().min(1, {
    message: "username or email is required",
  }),
  password: z.string().min(8, {
    message: "password must be at least 8 characters.",
  }),
  remeber_me: z.boolean().default(false),
});
export const LoginForm = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const [loading, setLoading] = useRecoilState(loadingState);

  useEffect(() => {
    // @ts-expect-error
    const userRole = session?.user?.role;

    if (session?.user && userRole) {
      setLoading(false);
      const redirect = redirectPathIfLogin(userRole);
      toast.success("Successfully logged in!");
      router.push(redirect);
    }
  }, [session, router]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      remeber_me: false,
    },
  });

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    const response: SignInResponse | undefined = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (response?.error) {
      toast.error("These credentials does not match with our record.");
      setLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 mt-5">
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
                    type="text"
                    placeholder="Username or email address"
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
              {/* <FormLabel>Password</FormLabel> */}
              <FormControl>
                <div className="flex items-center border rounded bg-white">
                  <Key width={20} className="text-gray-300 ml-3" />
                  <Input
                    type="password"
                    placeholder="Password"
                    {...field}
                    className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0  bg-transparent shadow-none ring-offset-transparent"
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="text-end">
          <Link href="/forget-password" className="text-theme-blue text-sm">
            Forget Password
          </Link>
        </div>

        <div className="text-center">
          <Button
            type="submit"
            variant="theme-blue"
            className="w-full"
            disabled={loading}
          >
            Log In
          </Button>
        </div>
      </form>

      <div className="text-center mt-5 text-xs text-theme-gray space-x-2">
        <span>{"Don't have an account?"}</span>
        <Link href="/register" className="text-theme-blue font-medium">
          Sign Up
        </Link>
      </div>
    </Form>
  );
};
