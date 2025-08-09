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
import { register, updateUser } from "@/lib/actions/auth";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Key, Mail, Phone, User } from "lucide-react";
import Link from "next/link";
import { redirectPathIfLogin } from "@/lib/utils";
import { SignInResponse, signIn } from "next-auth/react";
import { ActionResponse } from "@/types";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";

const formSchema = z
  .object({
    name: z.string().min(1, {
      message: "name must be at least 1 characters.",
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
    email: z
      .string()
      .min(1, {
        message: "This field has to be filled.",
      })
      .email("This is not a valid email."),
    phone: z.string(),
    password: z.string().min(8, {
      message: "password must be at least 8 characters.",
    }),
    confirmPassword: z.string().min(8, {
      message: "Confirm Password must be at least 8 characters.",
    }),
    role: z.enum(["garage", "mechanic", "user"], {
      required_error: "You need to select a role.",
    }),
    terms_agree: z.boolean().default(false),
    referral: z.string().nullable(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["password"],
  });

export const RegisterForm = () => {
  const [loading, setLoading] = useRecoilState(loadingState);
  const router = useRouter();
  const { data: session } = useSession();
  const [honeypot, setHoneypot] = useState("");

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
      name: "",
      email: "",
      phone: "",
      username: "",
      password: "",
      confirmPassword: "",
      referral:
        typeof window !== "undefined"
          ? window.sessionStorage.getItem("referral")
          : null,
    },
  });

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (honeypot) {
      form.reset();
      return;
    }

    setLoading(true);

    const response: ActionResponse = await register(values);
    if (response.success) {
      typeof window !== "undefined" &&
        window.sessionStorage.removeItem("referral");

      await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });
      // router.push("/login");
      // router.refresh();
      // toast.success(response.message);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 mt-5">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="w-full">
              {/* <FormLabel>Name</FormLabel> */}
              <FormControl>
                <div className="flex items-center border rounded bg-white">
                  <User width={20} className="text-gray-300 ml-3" />
                  <Input
                    placeholder="Your Name"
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
          name="username"
          render={({ field }) => (
            <FormItem className="w-full">
              {/* <FormLabel>Name</FormLabel> */}
              <FormControl>
                <div className="flex items-center border rounded bg-white">
                  <User width={20} className="text-gray-300 ml-3" />
                  <Input
                    placeholder="Your Username"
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
              {/* <FormLabel>Email Address</FormLabel> */}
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
              {/* <FormLabel>Email Address</FormLabel> */}
              <FormControl>
                <div className="flex items-center border rounded bg-white">
                  <Phone width={20} className="text-gray-300 ml-3" />
                  <Input
                    type="tel"
                    placeholder="Phone # (for referral reward)"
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
              {/* <FormLabel>Confirm Password</FormLabel> */}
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

        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem className="flex items-center gap-3">
              <FormLabel>Sign up as</FormLabel>
              <FormControl className="!-mt-[1px]">
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex items-center gap-3"
                >
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="garage" />
                    </FormControl>
                    <FormLabel className="font-normal">Garage</FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="mechanic" />
                    </FormControl>
                    <FormLabel className="font-normal">Mechanic</FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="user" />
                    </FormControl>
                    <FormLabel className="font-normal">User</FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage className="!-mt-0.5" />
            </FormItem>
          )}
        />

        <input
          type="hidden"
          name="honeypot"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />

        {/* <FormField
          control={form.control}
          name="terms_agree"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center space-x-3">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  required
                />
              </FormControl>
              <div className="leading-none text-sm">
                <FormLabel className="text-xs">
                  By clicking &apos;Sign Up&apos;, you agree to Tiger
                  Fles&apos;s Terms of Service & Privacy Policy
                </FormLabel>
              </div>
            </FormItem>
          )}
        /> */}

        <div className="text-center">
          <Button
            type="submit"
            variant="theme-blue"
            className="w-full"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? "Please wait..." : "Sign Up"}
          </Button>
        </div>
      </form>

      <div className="text-center mt-5 text-xs text-theme-gray space-x-2">
        <span>{"Already have an account?"}</span>
        <Link href="/login" className="text-theme-blue font-medium">
          Log In
        </Link>
      </div>
    </Form>
  );
};
