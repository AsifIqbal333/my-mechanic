"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, Upload, FileText, Image as ImageIcon, Video } from "lucide-react";
import { Garage } from "@/prisma/client";
import { ActionResponse, BookingAttachment } from "@/types";
import { uploadToR2 } from "@/lib/utils";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { bookAppointment } from "@/lib/actions/garage";
import { toast } from "sonner";

// Zod schema with custom validation
const bookingSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    phoneNumber: z.string().min(10, "Phone number must be at least 10 digits"),
    vehicleBrand: z.string().min(1, "Vehicle brand is required"),
    vehicleYear: z.string().min(4, "Vehicle year is required"),
    vehicleModel: z.string().min(1, "Vehicle model is required"),
    services: z.array(z.string()).optional(),
    issueDescription: z.string().optional(),
    attachments: z.array(z.any()).optional(),
  })
  .refine(
    (data) => {
      // At least one service must be selected OR issue description must be provided
      const hasServices = data.services && data.services.length > 0;
      const hasIssueDescription =
        data.issueDescription && data.issueDescription.trim().length > 0;
      return hasServices || hasIssueDescription;
    },
    {
      message:
        "Please either select at least one service or describe your vehicle issue",
      path: ["services"], // This will show the error on the services field
    }
  );

type BookingFormData = z.infer<typeof bookingSchema>;

const serviceOptions = [
  { id: "pa-inspection", label: "PA State Inspection" },
  { id: "oil-change", label: "Oil Change" },
  { id: "brakes", label: "Brakes" },
];

const currentYear = new Date().getFullYear();
const vehicleYears = Array.from({ length: 30 }, (_, i) =>
  (currentYear - i).toString()
);

interface PageProps {
  garage: Garage;
  vehicleBrands: string[];
}

export default function BookAppointment({ garage, vehicleBrands }: PageProps) {
  const [loading, setLoading] = useRecoilState(loadingState);
  const [attachments, setAttachments] = useState<File[]>([]);

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      name: "",
      phoneNumber: "",
      vehicleBrand: "",
      vehicleYear: "",
      vehicleModel: "",
      services: [],
      issueDescription: "",
      attachments: [],
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newFiles = Array.from(files);
      setAttachments((prev) => [...prev, ...newFiles]);
      form.setValue("attachments", [...attachments, ...newFiles]);
    }
  };

  const removeAttachment = (index: number) => {
    const newAttachments = attachments.filter((_, i) => i !== index);
    setAttachments(newAttachments);
    form.setValue("attachments", newAttachments);
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith("image/"))
      return <ImageIcon className="h-4 w-4" />;
    if (file.type.startsWith("video/")) return <Video className="h-4 w-4" />;
    return <FileText className="h-4 w-4" />;
  };

  const onSubmit = async (values: BookingFormData) => {
    // console.log("Form submitted with data:", {
    //   ...values,
    //   attachments: attachments.map((file) => ({
    //     name: file.name,
    //     size: file.size,
    //     type: file.type,
    //   })),
    // });
    setLoading(true);

    const files: BookingAttachment[] = [];
    if (values.attachments) {
      for (const file of values.attachments) {
        const type = file.type.split("/")[0];
        // upload file to server
        const response: ActionResponse = await uploadToR2(file, type);
        if (response.success) {
          files.push({
            type,
            path: response.link!,
          });
        }
      }
    }

    const response: ActionResponse = await bookAppointment(garage.subdomain!, {
      name: values.name,
      phoneNumber: values.phoneNumber,
      vehicleBrand: values.vehicleBrand,
      vehicleYear: values.vehicleYear,
      vehicleModel: values.vehicleModel,
      issueDescription: values.issueDescription,
      services: values.services ?? [],
      attachments: files,
    });

    if (response.success) {
      toast.success(
        "Your appointment request has been received. We will shortly reach you out."
      );
      form.reset();
      setAttachments([]);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-semibold text-center">
              Book Your Appointment
            </CardTitle>
            <CardDescription className="text-center">
              Fill out the form below to schedule your vehicle service
              appointment
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                {/* Personal Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">
                    Personal Information
                  </h3>

                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter your full name"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="phoneNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter your phone number"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Vehicle Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Vehicle Information</h3>

                  <FormField
                    control={form.control}
                    name="vehicleBrand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vehicle Brand *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select vehicle brand" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {vehicleBrands.map((brand) => (
                              <SelectItem key={brand} value={brand}>
                                {brand}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="vehicleYear"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Vehicle Year *</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select year" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {vehicleYears.map((year) => (
                                <SelectItem key={year} value={year}>
                                  {year}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="vehicleModel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Vehicle Model *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter vehicle model"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Service Selection */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Service Selection</h3>
                  <p className="text-sm text-gray-600">
                    Select the services you need or describe your issue below
                    (at least one is required)
                  </p>

                  <FormField
                    control={form.control}
                    name="services"
                    render={() => (
                      <FormItem>
                        <div className="space-y-3">
                          {serviceOptions.map((service) => (
                            <FormField
                              key={service.id}
                              control={form.control}
                              name="services"
                              render={({ field }) => {
                                return (
                                  <FormItem
                                    key={service.id}
                                    className="flex flex-row items-start space-x-3 space-y-0"
                                  >
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(
                                          service.id
                                        )}
                                        onCheckedChange={(checked) => {
                                          return checked
                                            ? field.onChange([
                                                ...(field.value || []),
                                                service.id,
                                              ])
                                            : field.onChange(
                                                field.value?.filter(
                                                  (value) =>
                                                    value !== service.id
                                                )
                                              );
                                        }}
                                      />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      {service.label}
                                    </FormLabel>
                                  </FormItem>
                                );
                              }}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Issue Description */}
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="issueDescription"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Describe Your Vehicle Issue (Optional)
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Please describe any specific issues or concerns with your vehicle..."
                            className="min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* File Attachments */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">
                    Attachments (Optional)
                  </h3>
                  <p className="text-sm text-gray-600">
                    Upload photos or videos that might help us understand your
                    vehicle&apos;s condition
                  </p>

                  <div className="space-y-4">
                    <Label htmlFor="file-upload" className="cursor-pointer">
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                        <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                        <span className="text-sm text-gray-600">
                          Click to upload files
                          {/* or drag and drop */}
                        </span>
                        <Input
                          id="file-upload"
                          type="file"
                          multiple
                          accept="image/*,video/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </div>
                    </Label>

                    {attachments.length > 0 && (
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">
                          Uploaded Files:
                        </Label>
                        {attachments.map((file, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                          >
                            <div className="flex items-center space-x-3">
                              {getFileIcon(file)}
                              <div>
                                <p className="text-sm font-medium">
                                  {file.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {(file.size / 1024 / 1024).toFixed(2)} MB
                                </p>
                              </div>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeAttachment(index)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Submit Button */}
                <Button type="submit" className="w-full" size="lg">
                  Book Appointment
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
