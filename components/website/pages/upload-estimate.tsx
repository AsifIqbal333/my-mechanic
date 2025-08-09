"use client";

import { Button } from "@/components/ui/button";
import Heading from "@/components/website/heading";
import Location from "@/components/website/location";
import Section from "@/components/website/section";
import VehicleInformation from "@/components/website/vehicle-information";
import React, { useRef, useState } from "react";
import Finalize from "@/components/website/finalize";
import { cn } from "@/lib/utils";
import EstimateUploader from "../estimate-uploader";
import { useRecoilState } from "recoil";
import { uploadEstimateState } from "@/atoms/estimate";
import BackButton from "@/components/back-button";
import NextButton from "@/components/next-button";
import { vehicleState } from "@/atoms/vehicle";
import { queryState } from "@/atoms/query";
import { upsertUploadEstimate } from "@/lib/actions/service";
import { toast } from "sonner";
import { loadingState } from "@/atoms/loading";
import { ActionResponse, ServiceWithQuestion } from "@/types";

export default function UploadEstimate({
  emails,
}: {
  emails: string | undefined;
}) {
  const [step, setStep] = useState("location");
  const [query] = useRecoilState(queryState);
  const [estimate, setEstimate] = useRecoilState(uploadEstimateState);
  const [vehicle] = useRecoilState(vehicleState);
  const [loading, setLoading] = useRecoilState(loadingState);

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
        "max-w-2xl p-3",
        step !== "location" && step !== "vehicle" && "shadow mt-3 md:mt-10"
      )}
    >
      {/* {step !== "location" && step !== "vehicle" && (
          <HeadlingService title="Upload Estimate" />
        )} */}

      {step === "location" && (
        <Location
          title="Upload estimate"
          currentStep={query.queryId ? "contact" : "terms"}
          returnStep={() => setStep("info-correct")}
        />
      )}

      {step === "vehicle" && (
        <>
          <VehicleInformation
            title="Upload Estimate"
            returnStep={(services: ServiceWithQuestion[]) => {
              setStep("upload");
            }}
            selectionType="upload-estimate"
            setBaseStep={() => setStep("location")}
            type=""
          />
          <div className="flex justify-center gap-3 mt-8">
            <BackButton onClick={() => setStep("location")} />

            {vehicle.vehicleId && (
              <NextButton onClick={() => setStep("info-correct")} />
            )}
          </div>
        </>
      )}

      {step === "info-correct" && (
        <>
          <div className="flex flex-col items-center">
            <Heading
              title="Does estimate have correct vehicle information/Vin?"
              className="text-black text-base sm:text-base md:text-base lg:text-base"
            />
            <div className="flex items-center flex-wrap gap-5 mt-5 mb-8">
              <Button
                variant={
                  estimate.vehicleInfoCorrect === ""
                    ? "white"
                    : estimate.vehicleInfoCorrect === "No"
                    ? "theme-blue"
                    : "white"
                }
                className="h-9 px-10"
                onClick={() => {
                  setStep("vehicle");
                  setEstimate((prev) => ({
                    ...prev,
                    vehicleInfoCorrect: "No",
                  }));
                }}
              >
                No
              </Button>
              <Button
                variant={
                  estimate.vehicleInfoCorrect === ""
                    ? "white"
                    : estimate.vehicleInfoCorrect === "Yes"
                    ? "theme-blue"
                    : "white"
                }
                className="h-9 px-10"
                onClick={() => {
                  setStep("upload");
                  setEstimate((prev) => ({
                    ...prev,
                    vehicleInfoCorrect: "Yes",
                  }));
                }}
              >
                Yes
              </Button>
            </div>
          </div>
          <div className="flex justify-center gap-3 mt-8">
            <BackButton onClick={() => setStep("vehicle")} />

            <NextButton onClick={() => setStep("upload")} />
          </div>
        </>
      )}

      {step === "upload" && (
        <EstimateUploader
          heading="Answer a few simple questions to get a quote."
          returnStep={() => setStep("finalize")}
          successAction={uploadEstimate}
          oldImage={estimate.estimate}
          oldComment={estimate.comment}
          emails={emails}
        />
      )}

      {/* {step === "finalize" && <Finalize />} */}
      {step === "finalize" && (
        <Finalize
          editAction={() => setStep("location")}
          className="shadow-none"
        />
      )}
    </Section>
  );
}
