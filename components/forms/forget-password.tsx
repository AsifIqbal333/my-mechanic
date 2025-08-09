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
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { Mail } from "lucide-react";
import { redirectPathIfLogin } from "@/lib/utils";
import { ActionResponse } from "@/types";

const formSchema = z.object({
  email: z
    .string()
    .min(1, {
      message: "This field has to be filled.",
    })
    .email("This is not a valid email."),
});
export const ForgetPasswordForm = () => {
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    // @ts-expect-error
    const userRole = session?.user?.role;

    if (session?.user && userRole) {
      const redirect = redirectPathIfLogin(userRole);
      toast.success("Successfully logged in!");
      router.push(redirect);
    }
  }, [session, router]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    await fetch("/api/auth/forgetpassword", {
      method: "POST",
      body: JSON.stringify({
        email: values.email,
      }),
    })
      .then((res) => res.json())
      .then((res: ActionResponse) => {
        if (res.success) {
          toast.success(res.message);
          form.reset();
        } else {
          toast.error(res.message);
        }
      })
      .catch((error: ActionResponse) => toast.error(error.message));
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
              <FormLabel>Email Address</FormLabel>
              <FormControl>
                <div className="flex items-center border rounded bg-white">
                  <Mail width={20} className="text-gray-300 ml-3" />
                  <Input
                    type="email"
                    placeholder="Enter your email address"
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
            className="w-full"
            disabled={form.formState.isSubmitting}
          >
            Send Reset Password Link
          </Button>
        </div>
      </form>
    </Form>
  );
};
