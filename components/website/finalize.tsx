"use client";

import { useRouter } from "next/navigation";
import { Button } from "../ui/button";
import { serviceState } from "@/atoms/service";
import { useRecoilState, useResetRecoilState } from "recoil";
import { queryState } from "@/atoms/query";
import { vehicleState } from "@/atoms/vehicle";
import { cn } from "@/lib/utils";
import { uploadEstimateState } from "@/atoms/estimate";
import { loadingState } from "@/atoms/loading";
import { transportState } from "@/atoms/transport";
import { transportsData } from "@/atoms/transports";

export default function Finalize({
  editAction,
  className,
}: {
  editAction?: () => void;
  className?: string;
}) {
  const router = useRouter();
  const resetQuery = useResetRecoilState(queryState);
  const resetVehicle = useResetRecoilState(vehicleState);
  const resetService = useResetRecoilState(serviceState);
  const resetEstimate = useResetRecoilState(uploadEstimateState);
  const resetLoading = useResetRecoilState(loadingState);
  const resetTransport = useResetRecoilState(transportState);
  const resetTransportDate = useResetRecoilState(transportsData);

  function clearData() {
    resetLoading();
    resetQuery();
    resetVehicle();
    resetService();
    resetEstimate();
    resetTransport();
    resetTransportDate();

    router.push("/");
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 shadow p-3 rounded-md mt-5 pb-6",
        className
      )}
    >
      <h5 className="text-lg font-semibold text-center text-theme-blue">
        Thank You for choosing {"MyMechanic.com"}
      </h5>
      <p>We will look into your request and get you a quote</p>

      <div className="flex flex-col gap-5 mt-5">
        <Button
          variant="theme-blue"
          className="h-9 sm:px-10"
          onClick={() => router.push("https://vcard.link/card/DFsN.vcf")}
        >
          Save MyMechanic to Phone Contacts
        </Button>
        <Button
          variant="white"
          className="h-9 sm:px-10 shadow"
          onClick={editAction}
        >
          Edit Request
        </Button>

        <Button
          variant="white"
          className="h-9 sm:px-10 shadow"
          onClick={clearData}
        >
          Back to home page
        </Button>
      </div>
    </div>
  );
}
