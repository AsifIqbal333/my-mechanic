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
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useEffect, useRef, useState } from "react";
import { queryState } from "@/atoms/query";
import { useRecoilState } from "recoil";
import { exploreAddress } from "@/lib/utils";
import { zipCodes } from "@/data";
import PleaseWait from "../please-wait";
import { addQuery } from "@/lib/actions/common";
import { toast } from "sonner";
import { ActionResponse } from "@/types";
import { useJsApiLoader, Autocomplete } from "@react-google-maps/api";
import { Library } from "@googlemaps/js-api-loader";
import { Make } from "@/prisma/client";
import { loadingState } from "@/atoms/loading";
import { serviceState } from "@/atoms/service";

interface PageProps {
  setStep?: any;
  action: () => void;
}
interface APIResponse {
  success: boolean;
  message?: string;
  data?: {
    makes: Make[];
    mechanicsIds: string[];
  };
}

const formSchema = z.object({
  address: z.nullable(z.string()),
  zipCode: z.nullable(z.string().max(5)),
});

const libraries: Library[] = ["places"];

export default function LocationForm({ setStep, action }: PageProps) {
  const [query, setQuery] = useRecoilState(queryState);
  const [loading, setLoading] = useRecoilState(loadingState);
  const [service, setService] = useRecoilState(serviceState);
  const [type, setType] = useState<"address" | "zip">(
    query.address ? "address" : "zip"
  );
  const [input, setInput] = useState(query.address ?? "");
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

    setQuery((prev) => ({
      ...prev,
      address: formattedAddress,
    }));

    setInput(formattedAddress);
  };

  // 1. Define your form.
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      address: query.address,
      zipCode: query.zipCode,
    },
  });

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (type === "address" && query.address === "") {
      toast.error("Please provide address detials");
      return;
    }
    if (type === "zip" && values.zipCode === "") {
      toast.error("Please enter your zip code");
      return;
    }

    setLoading(true);

    setQuery((prev) => ({
      ...prev,
      zipCode: values.zipCode as string,
    }));

    let zipCode = values.zipCode;

    // if type is address then fetch zip code from api
    if (type === "address") {
      const response = await exploreAddress(query.address as string);
      if (response.length > 0) {
        zipCode = response[0].address.postcode;

        setQuery((prev) => ({ ...prev, zipCode: zipCode as string }));
      }
    }
    // fetch mechanics in customer provided zip code
    const request = await fetch(`/api/mechanic/zipcode?zipcode=${zipCode}`);
    const response: APIResponse = await request.json();
    if (response.success) {
      // mechanics found with the zipcode
      if (
        response?.data?.mechanicsIds &&
        response.data.mechanicsIds.length > 0
      ) {
        // create query database record and get id
        const actionResponse: ActionResponse = await addQuery({
          queryId: query.queryId,
          email: query.email!,
          phone: query.phone!,
          ...values,
          state: query.queryId === "" ? "vehicle info" : "order created",
        });
        if (actionResponse.success) {
          setQuery((prev) => ({
            ...prev,
            queryId: actionResponse.id!,
          }));

          setService((state) => ({
            ...state,
            mechanicsIds: response.data ? response.data.mechanicsIds : [],
            makes: response.data ? response.data.makes : [],
          }));
          action();
        } else {
          toast.error(actionResponse.message);
        }
      } else {
        // mechanics not found with the zipcode
        // create query database record and get id and set state service not provided in area
        const response: ActionResponse = await addQuery({
          queryId: query.queryId,
          email: query.email!,
          phone: query.phone!,
          ...values,
          state: "service not provided in area",
        });

        if (response.success) {
          setQuery((prev) => ({
            ...prev,
            queryId: response.id!,
          }));
          setStep("no-service");
        } else {
          toast.error(response.message);
        }
      }
    } else {
      toast.error(response.message);
    }

    setLoading(false);

    // zip code is within range if allowed service zip codes
    // if (zipCodes.includes(zipCode as string)) {
    //   // create query database record and get id
    //   const response: ActionResponse = await addQuery({
    //     queryId: query.queryId,
    //     email: query.email!,
    //     phone: query.phone!,
    //     ...values,
    //     state: "vehicle info",
    //   });
    //   if (response.success) {
    //     setQuery((prev) => ({
    //       ...prev,
    //       queryId: response.id!,
    //     }));
    //     action();
    //   } else {
    //     toast.error(response.message);
    //   }
    // } else {
    //   // create query database record and get id and set state service not provided in area
    //   const response: ActionResponse = await addQuery({
    //     queryId: query.queryId,
    //     email: query.email!,
    //     phone: query.phone!,
    //     ...values,
    //     state: "service not provided in area",
    //   });

    //   if (response.success) {
    //     setQuery((prev) => ({
    //       ...prev,
    //       queryId: response.id!,
    //     }));
    //     setStep("no-service");
    //   } else {
    //     toast.error(response.message);
    //   }
    // }
  }

  const autocompleteRef = useRef<HTMLInputElement>(null);

  const handlePlaceSelect = () => {
    // @ts-ignore
    const place = autocompleteRef.current.getPlace();
    // Handle place selection logic here
    if (!place) {
      setQuery((prev) => ({
        ...prev,
        address: "",
      }));
      return;
    }
    formateAddress(place);
  };

  const onLoad = (autocomplete: any) => {
    // @ts-ignore
    autocompleteRef.current = autocomplete;
  };

  return (
    <div className="p-3 rounded-md pb-6 w-full md:w-[75%]">
      <RadioGroup
        defaultValue={type}
        onValueChange={(value: "address" | "zip") => setType(value)}
        className="flex space-x-3 mb-4"
      >
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="zip" id="r3" />
          <Label htmlFor="r3">Zip Code</Label>
        </div>
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="address" id="r2" />
          <Label htmlFor="r2">Home Address</Label>
        </div>
      </RadioGroup>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {type === "address" && (
            <>
              {isLoaded && (
                <Autocomplete
                  onLoad={onLoad}
                  onPlaceChanged={handlePlaceSelect}
                  options={{
                    types: ["address"],
                  }}
                >
                  <FormItem>
                    <FormLabel>Home Address</FormLabel>
                    <Input type="text" placeholder="Enter your home address" />
                  </FormItem>
                </Autocomplete>
              )}

              {/* <FormItem>
                <FormLabel>Your Address</FormLabel>
                <FormControl>
                  <Input
                    key={type}
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Your Address"
                  />
                </FormControl>
                <FormMessage />
              </FormItem> */}
            </>
          )}

          {type === "zip" && (
            <FormField
              control={form.control}
              name="zipCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Zip Code</FormLabel>
                  <FormControl>
                    {/* @ts-ignore */}
                    <Input placeholder="Zip Code" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <div className="flex items-center justify-center gap-3">
            <Button
              type="button"
              variant="theme-blue"
              className="h-9 px-10"
              onClick={() => setStep("contact")}
            >
              Back
            </Button>
            <Button
              type="submit"
              variant="theme-blue"
              className="h-9 px-10"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? <PleaseWait /> : "Continue"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
