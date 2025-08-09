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
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { toast } from "sonner";
import { Garage } from "@/prisma/client";
import { ActionResponse } from "@/types";
import { useEffect, useRef, useState } from "react";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { Textarea } from "@/components/ui/textarea";
import { LoadScript, Autocomplete } from "@react-google-maps/api";
import { Library } from "@googlemaps/js-api-loader";
import {
  generateSubdomain,
  RESTRICTED_SUBDOMAINS,
  uploadToR2,
} from "@/lib/utils";
import Image from "next/image";
import { updateGarage } from "@/lib/actions/garage";
import ContentCard from "../content-card";
import { Copy, ExternalLink } from "lucide-react";
import Link from "next/link";

const formSchema = z.object({
  name: z
    .string()
    .min(1, {
      message: "This field has to be filled.",
    })
    .max(30, { message: "garage name must be at most 30 characters long." }),
  subdomain: z
    .string()
    .min(5, {
      message: "subdomain must be at least 5 characters.",
    })
    .max(30, { message: "username must be at most 30 characters long." })
    .toLowerCase()
    .regex(/^[a-z0-9](?:[a-z0-9-]{0,28}[a-z0-9])?$/, {
      message:
        "subdomain can only contain lowercase letters, numbers, and hyphens (cannot start/end with hyphen).",
    })
    .refine((value) => !RESTRICTED_SUBDOMAINS.includes(value), {
      message: "This subdomain is restricted. Please choose a different one.",
    })
    .refine((value) => !value.startsWith("-") && !value.endsWith("-"), {
      message: "Subdomain cannot start or end with a hyphen.",
    }),
  email: z.string().email().min(1, {
    message: "This field has to be filled.",
  }),
  phone: z.string().min(1, {
    message: "This field has to be filled.",
  }),
  bio: z.string().min(1, {
    message: "This field has to be filled.",
  }),
  description: z.string().min(1, {
    message: "This field has to be filled.",
  }),
  zipCode: z.string().min(1, {
    message: "This field has to be filled.",
  }),
  address: z.string().min(1, {
    message: "This field has to be filled.",
  }),
  latitude: z.string().min(1, {
    message: "This field has to be filled.",
  }),
  longitude: z.string().min(1, {
    message: "This field has to be filled.",
  }),
  logo: z.string().min(1, {
    message: "This field has to be filled.",
  }),
});
const LIBRARIES: Library[] = ["places"];
const apiKey = process.env.NEXT_PUBLIC_GOOGLE_API_KEY!;

type AddressDetails = {
  streetNumber?: string;
  route?: string;
  postalCode?: string;
  city?: string;
  state?: string;
  country?: string;
  fullAddress: string;
  lat: number;
  lng: number;
};

const allowedMimes = [
  "png",
  "jpg",
  "jpeg",
  "image/png",
  "image/jpg",
  "image/jpeg",
];

export const GarageForm = ({ garage }: { garage: Garage }) => {
  const [loading, setLoading] = useRecoilState(loadingState);
  const [input, setInput] = useState(garage.address);
  const [file, setFile] = useState<File | null>(null);
  const [autocomplete, setAutocomplete] =
    useState<google.maps.places.Autocomplete | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: garage?.name ?? "",
      subdomain: garage?.subdomain ?? "",
      email: garage?.email ?? "",
      phone: garage?.phone ?? "",
      bio: garage?.bio ?? "",
      description: garage?.description ?? "",
      zipCode: garage?.zipCode ?? "",
      address: garage?.address ?? "",
      latitude: garage?.latitude ?? "",
      longitude: garage?.longitude ?? "",
      logo: garage?.logo ?? "",
    },
  });

  const {
    watch,
    setValue,
    formState: { touchedFields },
  } = form;
  const name = watch("name");
  const logo = watch("logo");

  useEffect(() => {
    if (name && !touchedFields.subdomain) {
      const generatedSubdomain = generateSubdomain(name);
      setValue("subdomain", generatedSubdomain, { shouldValidate: true });
    }
  }, [name, touchedFields.subdomain, setValue]);

  const onLoad = (autocompleteInstance: google.maps.places.Autocomplete) => {
    setAutocomplete(autocompleteInstance);
  };

  const onPlaceChanged = () => {
    if (autocomplete) {
      const place = autocomplete.getPlace();

      if (!place.geometry || !place.geometry.location) {
        console.error("No geometry for the selected place");
        return;
      }

      // Extract address components
      let streetNumber = "";
      let route = "";
      let postalCode = "";
      let city = "";
      let state = "";
      let country = "";

      place.address_components?.forEach((component) => {
        const types = component.types;
        if (types.includes("street_number")) {
          streetNumber = component.long_name;
        } else if (types.includes("route")) {
          route = component.long_name;
        } else if (types.includes("postal_code")) {
          postalCode = component.long_name;
        } else if (types.includes("locality")) {
          city = component.long_name;
        } else if (types.includes("administrative_area_level_1")) {
          state = component.long_name;
        } else if (types.includes("country")) {
          country = component.long_name;
        }
      });

      const addressDetails: AddressDetails = {
        streetNumber,
        route,
        postalCode,
        city,
        state,
        country,
        fullAddress: place.formatted_address || input!,
        lat: place.geometry.location.lat(),
        lng: place.geometry.location.lng(),
      };

      setInput(addressDetails.fullAddress);
      setValue("address", addressDetails.fullAddress);
      setValue("zipCode", addressDetails.postalCode!);
      setValue("latitude", String(addressDetails.lat!));
      setValue("longitude", String(addressDetails.lng!));
    }
  };

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);

    const response: ActionResponse = await updateGarage(values, garage.id);
    if (response.success) {
      toast.success(response.message);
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
      toast.error("Invalid file type. Only PNG,JPG,JPEG files are allowed.");
      return;
    }
    setLoading(true);

    // upload image to server
    const response: ActionResponse = await uploadToR2(file, "make");

    if (response.success) {
      setValue("logo", response.link!);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  const link = `http${process.env.NODE_ENV !== "development" ? "s" : ""}://${
    garage.subdomain
  }.${process.env.NEXT_PUBLIC_ROOT_DOMAIN!}`;

  const handleCopyLink = async () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(link);
        toast.success("Link successfully copied.");
      } catch (error) {
        console.error("Copy failed", error);
        toast.error("Failed to copy text.");
      }
    } else {
      toast.error("Clipboard API not available.");
    }
  };

  return (
    <div className="w-full">
      <ContentCard className="px-4 pb-16">
        <div className="flex items-center justify-between">
          <h2 className="text-theme-black text-xl font-semibold mb-5 pt-3">
            My Garage
          </h2>
          {garage.name && (
            <div className="flex items-center gap-3">
              <span
                title="copy link"
                className="cursor-pointer"
                onClick={handleCopyLink}
              >
                <Copy size={20} className="text-gray-500 hover:text-gray-700" />
              </span>

              <Link href={link} target="_blank" title="visit garage">
                <ExternalLink
                  size={20}
                  className="text-theme-blue hover:text-blue-700"
                />
              </Link>
            </div>
          )}
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid grid-cols-1 gap-5"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Garage Name</FormLabel>
                  <FormControl>
                    <Input type="text" placeholder="Gear Motors" {...field} />
                  </FormControl>
                  <FormDescription>
                    The name of your garage. This will be used as the meta title
                    on Google as well. Please use 32 characters maximum.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="subdomain"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Subdomain</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="gear-motors"
                      {...field}
                      className=""
                    />
                  </FormControl>
                  <FormDescription>
                    Choose a unique subdomain for your garage. This will be the
                    url for your garage will be visited by your customers.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="Email Address"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Email address of garage. If not have any you can use your
                      personal email address. This will show to users when they
                      will search your garage.
                    </FormDescription>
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
                        type="text"
                        placeholder="Phone Number"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Phone number of garage. This will show to users when they
                      will search your garage.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Bio</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="A bio about really interesting things."
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    The bio of your garage. This will tell users about your
                    garage.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="A description about really interesting things."
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    The description of your garage. This will be used as the
                    meta description on Google as well. Include SEO-optimized
                    keywords that you want to rank for.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="w-full">
              <LoadScript googleMapsApiKey={apiKey} libraries={LIBRARIES}>
                <Autocomplete
                  onLoad={onLoad}
                  onPlaceChanged={onPlaceChanged}
                  fields={[
                    "address_components",
                    "geometry",
                    "formatted_address",
                  ]}
                >
                  <FormItem>
                    <FormLabel>Garage Address</FormLabel>
                    <FormControl>
                      <Input
                        ref={inputRef}
                        value={input!}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Garage Address"
                      />
                    </FormControl>
                    <FormDescription>
                      Your garage address powered by google autocomplete
                      address.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                </Autocomplete>
              </LoadScript>
            </div>

            <FormField
              control={form.control}
              name="zipCode"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Area Zip Code</FormLabel>
                  <FormControl>
                    <Input type="text" placeholder="19020" {...field} />
                  </FormControl>
                  <FormDescription>
                    Please enter your zipcode where your garage is located.
                    Users will filters garages based on zipcodes.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormItem>
              <FormLabel>Garage Logo</FormLabel>
              <div className="relative w-32 h-24">
                <Image
                  src={logo}
                  alt="garage logo"
                  priority={true}
                  fill={true}
                  className="rounded-lg"
                />
              </div>
              <FormControl>
                <Input
                  ref={fileRef}
                  id="file"
                  type="file"
                  onChange={handleUploadFile}
                  accept=".png,jpg,jpeg,image/png,image/jpg,image/jpeg"
                />
              </FormControl>
              <FormDescription>
                Your garage logo publically visible for users.
              </FormDescription>
              <FormMessage />
            </FormItem>

            <div className="flex flex-col sm:flex-row items-center justify-center mt-10 gap-5">
              <Button
                type="submit"
                variant="theme-blue"
                className="px-16 order-1 sm:order-2"
                disabled={form.formState.isSubmitting}
              >
                Save Changes
              </Button>
            </div>
          </form>
        </Form>
      </ContentCard>
    </div>
  );
};
