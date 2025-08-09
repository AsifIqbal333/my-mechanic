"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormLabel,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { ActionResponse, UserMechanic } from "@/types";
import { toast } from "sonner";
import { createMechanic, updateMechanic } from "@/lib/actions/admin";
import { Key, Mail, User as UserIcon } from "lucide-react";
import { Checkbox } from "../ui/checkbox";

interface PageProps {
  open: boolean;
  onClose: () => void;
  user: UserMechanic | null;
}

const formSchema = z.object({
  name: z.string().min(5, {
    message: "name must be at least 5 characters.",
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
  password: z
    .string()
    .refine((val) => val === "" || val.length >= 8, {
      message: "password must be at least 8 characters.",
    })
    .optional(),
  confirmPassword: z
    .string()
    .refine((val) => val === "" || val.length >= 8, {
      message: "Confirm Password must be at least 8 characters.",
    })
    .optional(),
  canOnsiteServices: z.boolean().default(false),
  canHaveEstimator: z.boolean().default(false),
  isMobileMechanic: z.boolean().default(false),
});
// .refine((data) => data.password === data.confirmPassword, {
//   message: "Passwords don't match",
//   path: ["password"],
// });

export default function MechanicDialog({ open, onClose, user }: PageProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: user ? user.name : "",
      username: user ? user.username! : "",
      email: user ? user.email : "",
      password: "",
      confirmPassword: "",
      canOnsiteServices: user
        ? user.mechanic
          ? user.mechanic.isOnsiteServices
          : false
        : false,
      canHaveEstimator: user
        ? user.mechanic
          ? user.mechanic.isHaveEstimator
          : false
        : false,
      isMobileMechanic: user
        ? user.mechanic
          ? user.mechanic.isMobileMechanic
          : false
        : false,
    },
  });

  const [loading, setLoading] = useRecoilState(loadingState);

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (values.password !== values.confirmPassword) {
      form.setError("password", {
        message: "Passwords don't match",
      });
      return;
    }

    setLoading(true);
    if (!user) {
      const response: ActionResponse = await createMechanic({
        name: values.name,
        username: values.username,
        email: values.email,
        password: values.password!,
        canOnsiteServices: values.canOnsiteServices,
        canHaveEstimator: values.canHaveEstimator,
        isMobileMechanic: values.isMobileMechanic,
      });

      if (response.success) {
        toast.success("Mechanic successfully created");
        onClose();
      } else {
        toast.error(response.message);
      }
    } else {
      const response: ActionResponse = await updateMechanic({
        name: values.name,
        username: values.username,
        email: values.email,
        canOnsiteServices: values.canOnsiteServices,
        canHaveEstimator: values.canHaveEstimator,
        isMobileMechanic: values.isMobileMechanic,
        password: values.password ?? "",
      });

      if (response.success) {
        toast.success("Mechanic successfully updated");
        onClose();
      } else {
        toast.error(response.message);
      }
    }

    setLoading(false);
  }

  return (
    <Dialog open={open}>
      <DialogContent className="gap-3">
        <DialogTitle>
          <p className="text-center text-xl">
            {user ? "Update" : "New"} Mechanic
          </p>
        </DialogTitle>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <div className="flex items-center border rounded bg-white">
                      <UserIcon width={20} className="text-gray-300 ml-3" />
                      <Input
                        placeholder="Mechanic Name"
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
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <div className="flex items-center border rounded bg-white">
                      <UserIcon width={20} className="text-gray-300 ml-3" />
                      <Input
                        placeholder="Username of mechanic"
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
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <div className="flex items-center border rounded bg-white">
                      <Mail width={20} className="text-gray-300 ml-3" />
                      <Input
                        type="email"
                        placeholder="Mechanic Email Address"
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
            <FormField
              control={form.control}
              name="isMobileMechanic"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-3">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="leading-none !mt-0">
                    <FormLabel className="">Mobile Mechanic</FormLabel>
                  </div>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="canOnsiteServices"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-3">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="leading-none !mt-0">
                    <FormLabel className="">
                      Mechanic can offer On-site Services
                    </FormLabel>
                  </div>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="canHaveEstimator"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-3">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="leading-none !mt-0">
                    <FormLabel className="">
                      Mechanic can have Estimator
                    </FormLabel>
                  </div>
                </FormItem>
              )}
            />

            <div className="flex flex-wrap items-center gap-5 justify-center !mt-8">
              <Button
                type="button"
                variant="white"
                className="h-9 px-16 text-black bg-white shadow-md"
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="theme-blue"
                disabled={form.formState.isSubmitting}
                className="h-9 px-16"
              >
                Save
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
