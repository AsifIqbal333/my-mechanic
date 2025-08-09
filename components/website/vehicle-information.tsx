"use client";

import { useState } from "react";
import Card from "./card";
import Heading from "./heading";
import Section from "./section";
import Image from "next/image";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";
import LocationForm from "../forms/contact";
import { Button } from "../ui/button";
import ScanVin from "./scan-vin";
import Tag from "./tag";
import ManualVehicle from "./vehicle-manual";
import { cn } from "@/lib/utils";
import { useRecoilState } from "recoil";
import { vehicleState } from "@/atoms/vehicle";
import { Option, ServiceWithQuestion } from "@/types";

const options = [
  {
    key: "scan",
    value: "Scan VIN with camera",
  },
  {
    key: "tag",
    value: "Type Tag & State Manually",
  },
  {
    key: "manual",
    value: "Select Vehicle Manually",
  },
];

export default function VehicleInformation({
  title,
  returnStep,
  className,
  insideCard = true,
  setBaseStep,
  type,
  selectionType,
  currentStep,
}: {
  title: string;
  returnStep: (services: ServiceWithQuestion[]) => void;
  className?: string;
  insideCard?: boolean;
  setBaseStep: (step: string) => void;
  type: string;
  selectionType?: "get-estimate" | "upload-estimate";
  currentStep?: string;
}) {
  const [vehicle, setVehicle] = useRecoilState(vehicleState);

  // const [step, setStep] = useState(
  //   vehicle.type !== "" ? vehicle.type : "start"
  // );
  const [step, setStep] = useState("manual");

  return (
    <Section className={cn("md:mt-10 max-w-2xl", className)}>
      <Card className={`${!insideCard && "shadow-none"}`}>
        {step === "start" && (
          <Heading title={title} className="text-theme-blue lg:text-2xl" />
        )}

        {/* showing options */}
        {step === "start" && (
          <>
            <div className="relative w-72 h-44">
              <Image
                src={`/images/services/0dff204802655d9a75c70014c6405a04.png`}
                alt="Vehicle Door"
                priority={true}
                fill={true}
                className="rounded-md"
              />
            </div>

            <div className="flex flex-col gap-5 mt-4">
              {options.map((option: Option) => (
                <Button
                  key={option.key}
                  variant={option.key === step ? "theme-blue" : "white"}
                  className="h-9 px-16 shadow"
                  onClick={() => setStep(option.key)}
                >
                  {option.value}
                </Button>
              ))}
            </div>
          </>
        )}

        {/* {step === "scan" && (
          <ScanVin
            className="shadow-none"
            headingClass="-mt-4"
            heading="Scan vehicle VIN"
            helpText="Scan occurs automatically when camera aligned"
            extraInfo="Having trouble? Try typing the VIN manually."
            extraBtnText="Back"
            extraBtnAction={() => setStep("start")}
            successAction={returnStep}
          />
        )}

        {step === "tag" && (
          <Tag
            className="shadow-none"
            headingClass="-mt-4"
            heading="type TAG & two letter state code "
            extraBtnText="VIN manually"
            backBtnAction={() => setStep("start")}
            successAction={returnStep}
            defaultImages={["tag.png"]}
          />
        )} */}

        {step === "manual" && (
          <ManualVehicle
            title={title}
            successAction={returnStep}
            setBaseStep={setBaseStep}
            type={type}
            selectionType={selectionType}
            currentStep={currentStep}
          />
        )}
      </Card>
    </Section>
  );
}
