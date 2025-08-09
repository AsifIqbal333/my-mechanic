"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useRecoilState } from "recoil";
import { queryState } from "@/atoms/query";
import { useEffect, useRef, useState } from "react";
import { cn, exploreAddress } from "@/lib/utils";
import { serviceState } from "@/atoms/service";
import { vehicleState } from "@/atoms/vehicle";
import { upsertEstimateRequest } from "@/lib/actions/service";
import { toast } from "sonner";
import PleaseWait from "../please-wait";
import { loadingState } from "@/atoms/loading";
import { useJsApiLoader } from "@react-google-maps/api";
import { Library } from "@googlemaps/js-api-loader";
import { ActionResponse } from "@/types";

interface PageProps {
  setStep?: any;
  action: () => void;
  className?: string;
}

const formSchema = z.object({
  phone: z.string().min(1, {
    message: "phone field is required",
  }),
  address: z.string(),
});

const libraries: Library[] = ["places"];

export default function ServiceSiteInfo({
  setStep,
  action,
  className,
}: PageProps) {
  const [query] = useRecoilState(queryState);

  const [vehicle] = useRecoilState(vehicleState);
  const [service, setService] = useRecoilState(serviceState);
  const [loading, setLoading] = useRecoilState(loadingState);
  const [input, setInput] = useState(
    service.address !== "" ? service.address : query.address ?? ""
  );
  const [address, setAddress] = useState({
    address: service.address !== "" ? service.address : query.address ?? "",
    streat: service.streat ?? "",
    unit: service.unit ?? "",
    city: service.city ?? "",
    state: service.state ?? "",
    country: service.country ?? "",
    zip: service.zip ?? "",
  });
  const inputRef = useRef<HTMLInputElement>(null);

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_API_KEY!,
    libraries,
  });

  const formateAddress = (data: any) => {
    const addressComponents = data?.address_components;

    const componentMap = {
      subPremise: "",
      premise: "",
      street_number: "",
      route: "",
      country: "",
      postal_code: "",
      administrative_area_level_2: "",
      administrative_area_level_1: "",
    };

    for (const component of addressComponents) {
      const componentType = component.types[0];

      if (componentMap.hasOwnProperty(componentType)) {
        // @ts-ignore
        componentMap[componentType] = component.long_name;
      }
    }

    const formattedAddress =
      `${componentMap.subPremise} ${componentMap.premise} ${componentMap.street_number} ${componentMap.route}, ${componentMap.administrative_area_level_2}, ${componentMap.administrative_area_level_1}`.trim();

    setAddress({
      address: formattedAddress,
      streat: componentMap.street_number,
      unit: componentMap.route,
      city: componentMap.administrative_area_level_2,
      // @ts-ignore
      state: componentMap.administrative_area_level_1,
      zip: componentMap.postal_code,
      country: componentMap.country,
    });

    setInput(formattedAddress);
  };

  const handlePlaceChanged = async (address: any) => {
    if (!isLoaded) return;
    const place = address.getPlace();

    if (!place) {
      setAddress({
        address: "",
        streat: "",
        unit: "",
        city: "",
        state: "",
        country: "",
        zip: "",
      });
      return;
    }
    formateAddress(place);
  };

  useEffect(() => {
    if (!isLoaded || loadError) return;

    const options = {
      componentRestrictions: { country: "us" },
      fields: ["address_components", "geometry"],
    };

    const autocomplete = new google.maps.places.Autocomplete(
      inputRef.current as HTMLInputElement,
      options
    );
    autocomplete.addListener("place_changed", () =>
      handlePlaceChanged(autocomplete)
    );

    // return () => autocomplete.removeListener("place_changed", handlePlaceChanged);
  }, [isLoaded, loadError]);

  // 1. Define your form.
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      phone: service.phone != "" ? service.phone : query.phone ?? "",
      address: service.address !== "" ? service.address : query.address ?? "",
    },
  });

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (address.address === "") {
      toast.error("Please provide address detials!");
      return;
    }

    setLoading(true);
    const data = {
      queryId: query.queryId,
      vehicleId: vehicle.vehicleId,
      ...service,
      jobServiceId: service.requestIds,
      address: address.address,
      streat: address.streat,
      unit: address.unit,
      city: address.city,
      state: address.state,
      zip: address.zip,
      country: address.country,
      phone: values.phone,
      makes: [],
    };

    setService((prev) => ({ ...prev, ...address, phone: values.phone }));

    const response: ActionResponse = await upsertEstimateRequest(data);

    if (response.success) {
      setService((prev) => ({
        ...prev,
        requestIds: response.response as string[],
      }));
      action();
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  return (
    <div className={cn("shadow p-3 rounded-md pb-6", className)}>
      <p className="text-center text-sm font-medium pt-3 pb-6">
        Please verify your address details
      </p>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="flex flex-col gap-3">
            <div className="w-full">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input placeholder="Phone" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="w-full">
              <FormItem>
                <FormLabel>Your Full Address</FormLabel>
                <FormControl>
                  <Input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Your Full Address"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
              {/* <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Full Address</FormLabel>
                    <FormControl>
                      <Input
                        ref={inputRef}
                        placeholder="Your Full Address"
                        // {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} 
              />*/}
            </div>
          </div>

          <div className="text-center">
            <Button
              type="submit"
              variant="theme-blue"
              className="h-9 px-10"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? <PleaseWait /> : "Next"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
