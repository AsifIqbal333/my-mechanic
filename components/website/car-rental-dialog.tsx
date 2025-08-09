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
import { ActionResponse } from "@/types";
import { toast } from "sonner";

import { RentalCar } from "@/prisma/client";
import { useRef, useState } from "react";
import { uploadToR2 } from "@/lib/utils";
import { Checkbox } from "../ui/checkbox";
import { rentalCarRequest } from "@/lib/actions/common";
import Link from "next/link";

interface PageProps {
  open: boolean;
  onClose: () => void;
  carRental: RentalCar;
}

const formSchema = z.object({
  insuranceImage: z.string().min(1, {
    message: "This field has to be filled.",
  }),
  acceptTermsCondition: z.boolean().default(false),
});

const allowedMimes = [
  "png",
  "image/png",
  "jpg",
  "image/jpg",
  "jpeg",
  "image/jpeg",
];

export default function CarRentalDialog({
  open,
  onClose,
  carRental,
}: PageProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      insuranceImage: "",
      acceptTermsCondition: false,
    },
  });

  const fileRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useRecoilState(loadingState);
  const [file, setFile] = useState<File | null>(null);

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!values.acceptTermsCondition) {
      toast.error("Please accept the terms and conditions.");
      return;
    }

    setLoading(true);

    const response: ActionResponse = await rentalCarRequest({
      rentalCarId: carRental.id,
      insuranceImage: values.insuranceImage,
    });

    if (response.success) {
      toast.success(response.message);
      onClose();
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  async function handleUploadFile(event: any) {
    const file = event.target.files[0];
    if (!file) {
      setFile(null);
      toast.error("Please select a file to upload.");
      return;
    }

    if (!allowedMimes.includes(file.type)) {
      toast.error("Invalid file type. Only PNG files are allowed.");
      return;
    }
    setLoading(true);

    // upload image to server
    const response: ActionResponse = await uploadToR2(file, "make");

    if (response.success) {
      form.setValue("insuranceImage", response.link!);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  return (
    <Dialog open={open}>
      <DialogContent className="gap-3">
        <DialogTitle>
          <p className="text-center text-xl">Request For Rental car</p>
        </DialogTitle>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="insuranceImage"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Insurance Image</FormLabel>
                  <Input
                    ref={fileRef}
                    id="file"
                    type="file"
                    accept=".png,image/png,jpg,image/jpg,jpeg,image/jpeg"
                    placeholder="Upload image of car"
                    onChange={handleUploadFile}
                  />
                  <small className="text-theme-blue">
                    Please upload your insurance image.
                  </small>

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="acceptTermsCondition"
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
                      Accept{" "}
                      <Link href="/terms-conditions" className="text-blue-500">
                        terms and conditions
                      </Link>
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
                Request
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
