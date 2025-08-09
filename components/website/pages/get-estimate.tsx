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
import { ActionResponse, ServiceWithQuestion } from "@/types";
import VehicleInformation from "../vehicle-information";
import { servicesState } from "@/atoms/services";
import { vehicleState } from "@/atoms/vehicle";
import BackButton from "@/components/back-button";
import { uploadEstimateState } from "@/atoms/estimate";
import { loadingState } from "@/atoms/loading";
import { upsertUploadEstimate } from "@/lib/actions/service";
import { toast } from "sonner";
import EstimateUploader from "../estimate-uploader";
import { isUploadEstimateState } from "@/atoms/upload-estimate";
import Finalize from "../finalize";

interface PageProps {
  service: string | undefined;
  services: ServiceWithQuestion[];
  emails: string;
}
export default function GetEstimate(props: PageProps) {
  const [query] = useRecoilState(queryState);
  const [step, setStep] = useState(query.queryId ? "service" : "location");
  // const [step, setStep] = useState("service");
  const [vehicleStep, setVehicleStep] = useState("");
  // const [isUploadEstimate, setIsUploadEstimate] = useState(false);
  // const [service, setService] = useState(props.service ?? "");
  // const [step, setStep] = useState("vehicle");
  const [service, setService] = useState<Service | null>(null);
  const [services, setServices] = useRecoilState(servicesState);
  const [vehicle] = useRecoilState(vehicleState);
  const [estimate, setEstimate] = useRecoilState(uploadEstimateState);
  const [loading, setLoading] = useRecoilState(loadingState);
  const [isUploadEstimate, setIsUploadEstimate] = useRecoilState(
    isUploadEstimateState
  );

  const [serviceAtom, setServiceAtom] = useRecoilState(serviceState);
  const [openDialoge, setOpenDialoge] = useState(false);
  const resetQuery = useResetRecoilState(queryState);
  const resetService = useResetRecoilState(serviceState);
  const resetVehicle = useResetRecoilState(vehicleState);
  const resetEstimate = useResetRecoilState(uploadEstimateState);
  const resetUploadEstimate = useResetRecoilState(isUploadEstimateState);

  useEffect(() => {
    // user has return from mechanic certificate page
    if (props.service && serviceAtom.serviceId && query.queryId) {
      const serviceItem = props.services.find(
        (item: ServiceWithQuestion) => item.id === serviceAtom.serviceId
      );
      setService(serviceItem);
      setStep("service");
    } else if (props.service && serviceAtom.serviceId === "") {
      // if service slug is set and user refresh the page

      const serviceItem = props.services.find(
        (item: ServiceWithQuestion) => item.slug === props.service
      );

      if (serviceItem) {
        setServiceAtom((prev) => ({
          ...prev,
          serviceId: serviceItem.id,
        }));
      } else {
        // Service not found in the list
        if (!isUploadEstimate) {
          reset();
        }
      }
    } else {
      // reset();
      if (!isUploadEstimate) {
        reset();
      }
    }
    // }
  }, [props.service]);

  function reset() {
    resetQuery();
    resetVehicle();
    resetService();
    resetEstimate();
    resetUploadEstimate();
    setStep("location");
  }

  async function uploadEstimate(image: string, comment: string) {
    setLoading(true);

    const data = {
      queryId: query.queryId,
      vehicleId: vehicle.vehicleId,
      ...estimate,
      estimate: image,
      comment,
    };

    setEstimate((prev) => ({
      ...prev,
      estimate: image,
      comment,
    }));

    const response: ActionResponse = await upsertUploadEstimate(data);

    if (response.success) {
      setEstimate((prev) => ({
        ...prev,
        estimateId: response.id as string,
      }));

      setStep("finalize");
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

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
          title="Request an estimate"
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
          title="Get Estimate"
          returnStep={(services: ServiceWithQuestion[]) => {
            const serviceItem = services.find(
              (item: ServiceWithQuestion) => item.id === serviceAtom.serviceId
            );

            if (serviceItem) {
              setService(serviceItem);
              // user has already created a service so no need to show mechanic certificate dailog
              if (serviceAtom.requestIds.length > 0) {
                setStep("service");
              } else {
                setOpenDialoge(true);
              }
              // setStep("service");
            } else {
              setStep("services");
            }

            // service ? setOpenDialoge(true) : setStep("finalize")
            // setStep("services");
          }}
          // setBaseStep={() => setStep("location")}
          setBaseStep={(item: string) => setStep(item)}
          type="estimate-service"
          selectionType="get-estimate"
          currentStep={vehicleStep}
        />
      )}

      {step === "services" && (
        <div className="flex flex-col items-center px-3">
          <Heading
            title="Select your service"
            className="text-black text-base sm:text-base md:text-base lg:text-base"
          />
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-5 my-10 mt-5">
            {services.map((item: ServiceWithQuestion) => (
              <div
                key={item.name}
                className={cn(
                  "flex flex-col items-center gap-4 rounded bg-theme-light-blue/50 hover:scale-110 p-2 cursor-pointer",
                  serviceAtom.serviceId === item.id &&
                    "border border-theme-blue"
                )}
                onClick={() => {
                  setService(item);
                  // setStep("service");
                  setServiceAtom((prev) => ({
                    ...prev,
                    serviceId: item.id,
                  }));

                  // user has already created a service so no need to show mechanic certificate dailog
                  if (serviceAtom.requestIds.length > 0) {
                    setStep("service");
                  } else {
                    setOpenDialoge(true);
                  }
                  // setOpenDialoge(true);
                }}
              >
                <div className="w-10 h-10 rounded-full bg-white shadow p-2">
                  <Image
                    src={item.logo}
                    width={100}
                    height={100}
                    className="w-full object-contain"
                    alt={item.name}
                  />
                </div>

                <p className="text-center text-xs sm:text-sm text-theme-gray-light">
                  {item.name}
                </p>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between mt-8 w-full">
            <BackButton
              onClick={() => {
                setStep("vehicle");
                setVehicleStep("verification");
              }}
            />
          </div>
        </div>
      )}

      {step === "service" && service && (
        <ServiceQuestionAnswer
          service={service}
          setBaseStep={setStep}
          setVehicleStep={setVehicleStep}
          emails={props.emails}
        />
      )}

      {step === "service" && isUploadEstimate && (
        <EstimateUploader
          heading="Answer a few simple questions to get a quote."
          returnStep={() => setStep("finalize")}
          successAction={uploadEstimate}
          oldImage={estimate.estimate}
          oldComment={estimate.comment}
          emails={props.emails}
        />
      )}

      {step === "finalize" && (
        <Finalize
          editAction={() => setStep("location")}
          className="shadow-none"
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

      <QualificationDialog
        open={openDialoge}
        onClose={() => {
          setStep("service");
          setOpenDialoge(false);
        }}
        sureUrl={`qualifications?redirectUrl=${encodeURIComponent(
          `/get-estimate?service=${encodeURIComponent(service?.slug!)}`
        )}`}
      />
    </Section>
  );
}
