"use client";

import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "../ui/textarea";
import { cn } from "@/lib/utils";
import { QuestionFile, ServiceDefaultValue } from "@/types";
import { useState } from "react";
import UploadFiles from "../website/upload-files";

const formSchema = z.object({
  value: z.string().min(1, {
    message: "The field is required",
  }),
});

export default function InputElement({
  successAction,
  defaultValues,
  type,
  label,
  placeholder,
  className,
  allowFile = false,
  btnText,
}: {
  successAction?: (value: string, files: QuestionFile[]) => void;
  defaultValues?: ServiceDefaultValue;
  type: "text" | "number" | "textarea";
  label: string;
  placeholder: string;
  className?: string;
  allowFile?: boolean;
  btnText?: string;
}) {
  const [files, setFiles] = useState<QuestionFile[]>(
    defaultValues?.files ?? []
  );
  // 1. Define your form.
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      value: defaultValues ? defaultValues.answer : "",
    },
  });

  // 2. Define a submit handler.
  function onSubmit(values: z.infer<typeof formSchema>) {
    successAction && successAction(String(values.value), files);
  }
  return (
    <>
      <div className={cn("p-3 rounded-md pb-6 w-full md:w-[80%]", className)}>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              name="value"
              render={({ field }) => (
                <FormItem className="mb-4">
                  <FormLabel>{label}</FormLabel>
                  <FormControl>
                    {type !== "textarea" ? (
                      <Input type={type} placeholder={placeholder} {...field} />
                    ) : (
                      <Textarea
                        placeholder={placeholder}
                        {...field}
                        className="resize-0 h-32"
                      />
                    )}
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {allowFile && (
              <UploadFiles
                defaultValues={files}
                successCallback={(items: QuestionFile[]) => setFiles(items)}
                folder="input"
              />
            )}

            <div className="text-center mt-5">
              <Button type="submit" variant="theme-blue" className="h-9 px-10">
                {btnText ?? "Continue"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </>
  );
}
