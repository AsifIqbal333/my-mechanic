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
import { upsertRentalCar } from "@/lib/actions/admin";
import { Checkbox } from "../ui/checkbox";
import { RentalCar } from "@/prisma/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRef, useState } from "react";
import { uploadToR2 } from "@/lib/utils";

interface PageProps {
  open: boolean;
  onClose: () => void;
  carRental: RentalCar | null;
}

const formSchema = z.object({
  title: z.string().min(1, {
    message: "This field has to be filled.",
  }),
  price: z.string().min(1, {
    message: "This field has to be filled.",
  }),
  image: z.string().min(1, {
    message: "This field has to be filled.",
  }),
  class: z.string().min(1, {
    message: "This field has to be filled.",
  }),
  seats: z.string().min(1, {
    message: "This field has to be filled.",
  }),
  active: z.boolean().default(false),
});

const allowedMimes = [
  "png",
  "image/png",
  "jpg",
  "image/jpg",
  "jpeg",
  "image/jpeg",
];

export default function UpsertCarRentalDialog({
  open,
  onClose,
  carRental,
}: PageProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: carRental ? carRental.title : "",
      price: carRental ? carRental.price : "",
      image: carRental ? carRental.image : "",
      seats: carRental ? carRental.seats : "",
      class: carRental ? carRental.class : "",
      active: carRental ? carRental.active : true,
    },
  });

  const fileRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useRecoilState(loadingState);
  const [file, setFile] = useState<File | null>(null);

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);

    const response: ActionResponse = await upsertRentalCar({
      id: carRental?.id,
      title: values.title,
      price: values.price,
      image: values.image,
      seats: values.seats,
      class: values.class,
      active: values.active,
    });

    if (response.success) {
      toast.success(
        `Rental car successfully ${carRental ? "updated" : "created"}`
      );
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
      form.setValue("image", response.link!);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  return (
    <Dialog open={open}>
      <DialogContent className="gap-3">
        <DialogTitle>
          <p className="text-center text-xl">
            {carRental ? "Update" : "New"} Rental car
          </p>
        </DialogTitle>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Title of car ex: Toyota Camry"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Price</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Price of rental car per day ex: $100"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="seats"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Seats</FormLabel>
                  <FormControl>
                    <Input placeholder="Number of seats cars have" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="image"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Image</FormLabel>
                  <Input
                    ref={fileRef}
                    id="file"
                    type="file"
                    accept=".png,image/png,jpg,image/jpg,jpeg,image/jpeg"
                    placeholder="Upload image of car"
                    onChange={handleUploadFile}
                  />
                  {carRental && (
                    <small className="text-theme-blue">
                      Leave black if want to keep old image
                    </small>
                  )}

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="class"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Class</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select class of car" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="AC">AC</SelectItem>
                      <SelectItem value="Non AC">Non AC</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="active"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-3">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="leading-none !mt-0">
                    <FormLabel className="">Active</FormLabel>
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
