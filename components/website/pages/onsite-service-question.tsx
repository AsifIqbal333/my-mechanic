"use client";

import Heading from "@/components/website/heading";
import Location from "@/components/website/location";
import Section from "@/components/website/section";
import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import Image from "next/image";
import QualificationDialog from "../qualification-dialog";
import { useRecoilState, useResetRecoilState } from "recoil";
import { queryState } from "@/atoms/query";
import { serviceState } from "@/atoms/service";
import { Service } from "@/prisma/client";
import ServiceQuestionAnswer from "../service-question-answer";
import { ServiceWithQuestion } from "@/types";
import VehicleInformation from "../vehicle-information";
import { servicesState } from "@/atoms/services";
import { vehicleState } from "@/atoms/vehicle";

interface PageProps {
  service: string | undefined;
  services: ServiceWithQuestion[];
  emails: string;
}
export default function OnsiteServiceQuestion(props: PageProps) {
  const [query] = useRecoilState(queryState);
  const [step, setStep] = useState(query.queryId ? "service" : "location");
  const [vehicleStep, setVehicleStep] = useState("");
  // const [service, setService] = useState(props.service ?? "");
  // const [step, setStep] = useState("vehicle");
  const [service, setService] = useState<Service | null>(null);

  const [serviceAtom, setServiceAtom] = useRecoilState(serviceState);
  const [openDialoge, setOpenDialoge] = useState(false);
  const resetQuery = useResetRecoilState(queryState);
  const resetVehicle = useResetRecoilState(vehicleState);

  useEffect(() => {
    if (props.service && serviceAtom.serviceId === "") {
      const serviceItem = props.services.find(
        (item: ServiceWithQuestion) => item.slug === props.service
      );

      if (serviceItem) {
        setServiceAtom((prev) => ({
          ...prev,
          serviceId: serviceItem.id,
        }));
      }
    }

    if (step === "service" && !service) {
      console.log("Inside reset function");

      resetQuery();
      resetVehicle();
      setStep("location");
    }
  }, [props.service]);

  return (
    <Section
      className={cn(
        `${
          step === "services" ? "max-w-4xl" : "max-w-2xl"
        } p-0 sm:p-2 md:p-3 w-full`,
        step !== "location" && step !== "vehicle" && "shadow"
      )}
    >
      {/* {step !== "location" && step !== "vehicle" && (
          <HeadlingService title="Upload Estimate" />
        )} */}

      {step === "location" && (
        <Location
          title="On-site Service"
          currentStep={query.queryId ? "contact" : "terms"}
          returnStep={() => {
            setStep("vehicle");
            // if (service) {
            //   setOpenDialoge(true);
            // } else {
            //   setStep("services");
            // }
          }}
          page=""
        />
      )}

      {step === "vehicle" && (
        <VehicleInformation
          title="On-site Service"
          returnStep={(services: ServiceWithQuestion[]) => {
            const serviceItem = services.find(
              (item: ServiceWithQuestion) => item.id === serviceAtom.serviceId
            );
            setService(serviceItem);
            setStep("service");

            // service ? setOpenDialoge(true) : setStep("finalize")
            // setStep("services");
          }}
          setBaseStep={() => setStep("location")}
          type="on-site-service"
          selectionType="get-estimate"
          currentStep={vehicleStep}
        />
      )}

      {step === "service" && service && (
        <ServiceQuestionAnswer
          service={service}
          setBaseStep={setStep}
          emails={props.emails}
          setVehicleStep={setVehicleStep}
        />
      )}

      {/* {step === "vehicle" && (
        <VehicleInformation
          title="On-site services"
          returnStep={() =>
            service ? setOpenDialoge(true) : setStep("finalize")
          }
        />
      )}

      {step === "finalize" && <Finalize />} */}

      {/* <QualificationDialog
        open={openDialoge}
        onClose={() => {
          setStep("service");
          setOpenDialoge(false);
        }}
        sureUrl={`qualifications?redirectUrl=${encodeURIComponent(
          `/get-estimate?service=${encodeURIComponent(service?.slug!)}`
        )}`}
      /> */}
    </Section>
  );
}
