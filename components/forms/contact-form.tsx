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
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { ActionResponse, QuestionFile } from "@/types";
import { toast } from "sonner";
import { saveContactMessage } from "@/lib/actions/common";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import UploadFiles from "../website/upload-files";

const formSchema = z.object({
  name: z.string().min(3, {
    message: "first name must be at least 3 characters.",
  }),
  phone: z.string().min(10, {
    message: "phone number is required.",
  }),
  email: z
    .string()
    .min(1, {
      message: "This field has to be filled.",
    })
    .email("This is not a valid email."),
  // subject: z.string().min(5, {
  //   message: "subject must be at least 5 characters.",
  // }),
  message: z.string().min(15, {
    message: "message must be at least 15 characters.",
  }),
});
export const ContactForm = () => {
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useRecoilState(loadingState);
  const [files, setFiles] = useState<QuestionFile[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      // subject: "",
      message: "",
    },
  });

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (honeypot) {
      form.reset();
      return;
    }

    setLoading(true);

    const response: ActionResponse = await saveContactMessage({
      ...values,
      files,
    });

    if (response.success) {
      form.reset();
      setFiles([]);
      toast.success(response.message);
      // setTimeout(() => {
      //   console.log("timeout called");

      //   window.location.reload();
      // }, 2000);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="grid grid-cols-1 w-full gap-5"
      >
        <input
          type="hidden"
          name="honeypot"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
        <div className="flex flex-col lg:flex-row gap-5">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Name"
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

        <div className="flex flex-col lg:flex-row gap-5">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Email Address"
                    {...field}
                    className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0 shadow-lg"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>Subject</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter Subject"
                    {...field}
                    className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0 shadow-lg"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          /> */}
        </div>

        <div className="">
          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>Message</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Message..."
                    {...field}
                    className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0 shadow-lg resize-none"
                    rows={10}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="">
          <UploadFiles
            defaultValues={files}
            successCallback={(items: QuestionFile[]) => setFiles(items)}
            folder="contact"
          />
        </div>

        <div className="text-center mt-5">
          <Button
            type="submit"
            variant="theme-blue"
            className="w-60"
            disabled={form.formState.isSubmitting}
          >
            Send Message
          </Button>
        </div>
      </form>
    </Form>
  );
};
