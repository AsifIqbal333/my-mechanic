"use client";

import { useState } from "react";
import Card from "./card";
import Heading from "./heading";
import Section from "./section";
import Image from "next/image";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";
import ContactForm from "../forms/contact";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import LocationForm from "../forms/location";
import { useRecoilState } from "recoil";
import { queryState } from "@/atoms/query";
import QualificationDialog from "./qualification-dialog";

export default function Location({
  title,
  returnStep,
  className,
  page,
  currentStep,
}: {
  title: string;
  returnStep: () => void;
  className?: string;
  page?: string;
  currentStep?: string;
}) {
  const [query, setQuery] = useRecoilState(queryState);
  const [step, setStep] = useState(() => {
    let step = "terms";
    if (currentStep) {
      step = currentStep;
    } else if (query.queryId !== "") {
      step = "location";
    }

    return step;
  });
  const [openDialoge, setOpenDialoge] = useState(false);

  return (
    <Section className={cn("md:mt-10 max-w-2xl", className)}>
      <Card>
        <Heading title={title} className="text-theme-blue lg:text-2xl" />

        {/* agree on terms and privacy */}
        {step === "terms" && (
          <>
            {page && (
              <h6 className="font-semibold text-base md:text-lg">{page}</h6>
            )}

            <p className="text-sm">
              We have a few questions and will walk you through taking photos of
              your vehicle
            </p>

            <div className="relative w-72 h-44">
              <Image
                src={`/images/services/7721abd2cc4aa0b145dee5cfa2e3215a.png`}
                alt="Agree terms"
                priority={true}
                fill={true}
                className="rounded-md"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox id="terms" onCheckedChange={() => setStep("contact")} />
              <label
                htmlFor="terms"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                I agree to the{" "}
                <Link href="/terms-condition" className="text-blue-400">
                  Terms
                </Link>{" "}
                of Use and{" "}
                <Link href="/privacy-policy" className="text-blue-400">
                  Privacy Policy
                </Link>
              </label>
            </div>
          </>
        )}

        {/* select location */}
        {step === "contact" && (
          <>
            <h6 className="font-semibold text-base md:text-lg">
              {/* Enter your phone number and email */}
              Enter your email address
            </h6>

            <ContactForm action={() => setStep("location")} />
          </>
        )}

        {/* select location */}
        {step === "location" && (
          <>
            <h6 className="font-semibold text-theme-blue text-base md:text-lg">
              Entre your location
            </h6>

            <LocationForm action={returnStep} setStep={setStep} />
          </>
        )}

        {/*  not providing service in the area */}
        {step === "no-service" && (
          <>
            <h6 className="font-medium text-base text-center">
              Sorry we do not provide services in your Area yet. We will notify
              you once we expland and available for service in your area.
            </h6>

            <div className="mt-8 flex flex-col flex-wrap gap-5 justify-center">
              <Link href="https://vcard.link/card/DFsN.vcf" className="w-full">
                <Button variant="theme-blue" className="h-9 sm:px-10">
                  Save MyMechanic to Phone Contacts
                </Button>
              </Link>
              <Link href="/qualifications">
                <Button variant="white" className="h-9 px-10 w-full">
                  {"View Technician's Certifications"}
                </Button>
              </Link>

              <Button
                variant="white"
                className="h-9 px-10"
                onClick={() => {
                  setStep("location");
                  setQuery((prev) => ({
                    ...prev,
                    location: "",
                    zipCode: "",
                    queryId: "",
                  }));
                }}
              >
                Back
              </Button>
            </div>

            <QualificationDialog
              open={openDialoge}
              onClose={() => {
                setOpenDialoge(false);
              }}
              sureUrl={`qualifications?redirectUrl=${encodeURIComponent(
                `/get-estimate`
              )}`}
            />
          </>
        )}
      </Card>
    </Section>
  );
}
