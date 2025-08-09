"use client";

import { cn, searchVehicleThroughVin } from "@/lib/utils";
import { Button } from "../ui/button";
import { Camera } from "lucide-react";
import { useState } from "react";
import { Scanner } from "@yudiel/react-qr-scanner";
import { Input } from "../ui/input";
import { toast } from "sonner";
import PleaseWait from "../please-wait";
import { useRecoilState, useResetRecoilState } from "recoil";
import { vehicleState } from "@/atoms/vehicle";
import { queryState } from "@/atoms/query";
import { addVehicle } from "@/lib/actions/common";
import { loadingState } from "@/atoms/loading";

interface PageProps {
  className?: string;
  headingClass?: string;
  heading?: string;
  helpText: string;
  extraInfo?: string;
  extraBtnText?: string;
  extraBtnAction?: () => void;
  successAction?: () => void;
}

export default function ScanVin({
  className,
  headingClass,
  heading,
  helpText,
  extraInfo,
  extraBtnText,
  extraBtnAction,
  successAction,
}: PageProps) {
  const [vehicle, setVehicle] = useRecoilState(vehicleState);
  const [loading, setLoading] = useRecoilState(loadingState);
  const [vin, setVin] = useState(vehicle.vin ?? ""); // JHMZE2H71AS012006
  // const [vin, setVin] = useState("JHMZE2H71AS012006");
  const [manuall, setManuall] = useState(vehicle.vin !== "");
  // const [manuall, setManuall] = useState(true);
  const [step, setStep] = useState("start");
  const resetVehicle = useResetRecoilState(vehicleState);

  const [query] = useRecoilState(queryState);

  const fetchVehicle = async () => {
    if (!vin) {
      toast.error("Please enter a valid VIN");
      return;
    }
    setLoading(true);

    // Fetch vehicle data from API using the VIN
    const response = await searchVehicleThroughVin(vin);
    if (response) {
      const data = {
        vin,
        make: response.make.name,
        model: response.model.name,
        year: String(response.years[0].year),
        trim: response.years[0].styles[0].trim,
        engineSize: String(response.engine.size),
        engineType: response.engine.type,
        transmissionType: response.transmission.transmissionType,
        numberOfSpeeds: response.transmission.numberOfSpeeds,
        drivenWheels: response.drivenWheels,
        vehicleStyle: response.categories.vehicleStyle,
        body: response.years[0].styles[0].submodel.body,
      };

      setVehicle((prev) => ({
        ...prev,
        ...data,
        // vehicleId: vehicleInfo.id as string,
        type: "scan",
      }));

      setStep("verification");

      // add vehicle info to database
      // const vehicleInfo = await addVehicle({ ...data, queryId: query.queryId });

      // if (vehicleInfo.success) {
      //   setVehicle((prev) => ({
      //     ...prev,
      //     ...data,
      //     vehicleId: vehicleInfo.id as string,
      //     type: "scan",
      //   }));

      //   successAction && successAction();
      // } else {
      //   toast.error(vehicleInfo.message);
      // }
    } else {
      toast.error("No vehicle found with this VIN");
    }

    setLoading(false);
  };

  async function continueNext() {
    const vehicleInfo = await addVehicle({
      vehicleId: vehicle.vehicleId,
      vin: vehicle.vin,
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      engineSize: vehicle.engineSize,
      engineType: vehicle.engineType,
      trim: vehicle.trim,
      transmissionType: vehicle.transmissionType,
      numberOfSpeeds: vehicle.numberOfSpeeds,
      drivenWheels: vehicle.numberOfSpeeds,
      vehicleStyle: vehicle.vehicleStyle,
      body: vehicle.body,
      drivetrain: vehicle.drivetrain,
      queryId: query.queryId,
    });

    if (vehicleInfo.success) {
      setVehicle((prev) => ({ ...prev, vehicleId: vehicleInfo.id as string }));
      successAction && successAction();
    } else {
      toast.error(vehicleInfo.message);
    }
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 shadow p-3 rounded-md mt-5 pb-6",
        className
      )}
    >
      {step === "verification" ? (
        <div className="-mt-5">
          <p className="text-theme-blue text-base font-semibold text-center mb-5">
            Please verify vehicle informations
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-x-20">
            <div className="flex items-center gap-2 w-full">
              <span className="font-semibold">VIN: </span>
              <span>{vehicle.vin != "" ? vehicle.vin : "N/A"}</span>
            </div>
            <div className="flex items-center gap-2 w-full">
              <span className="font-semibold">Make: </span>
              <span>{vehicle.make != "" ? vehicle.make : "N/A"}</span>
            </div>
            <div className="flex items-center gap-2 w-full">
              <span className="font-semibold">Model: </span>
              <span>{vehicle.model != "" ? vehicle.model : "N/A"}</span>
            </div>
            <div className="flex items-center gap-2 w-full">
              <span className="font-semibold">Year: </span>
              <span>{vehicle.year != "" ? vehicle.year : "N/A"}</span>
            </div>
            <div className="flex items-center gap-2 w-full">
              <span className="font-semibold">Engine Size: </span>
              <span>
                {vehicle.engineSize != "" ? vehicle.engineSize : "N/A"}
              </span>
            </div>
            <div className="flex items-center gap-2 w-full">
              <span className="font-semibold">Engine Type: </span>
              <span>
                {vehicle.engineType != "" ? vehicle.engineType : "N/A"}
              </span>
            </div>
            <div className="flex items-center gap-2 w-full">
              <span className="font-semibold">Trim: </span>
              <span>{vehicle.trim != "" ? vehicle.trim : "N/A"}</span>
            </div>
            <div className="flex items-center gap-2 w-full">
              <span className="font-semibold">Transmission Type: </span>
              <span>
                {vehicle.transmissionType != ""
                  ? vehicle.transmissionType
                  : "N/A"}
              </span>
            </div>
            <div className="flex items-center gap-2 w-full">
              <span className="font-semibold">Number of Speeds: </span>
              <span>
                {vehicle.numberOfSpeeds != "" ? vehicle.numberOfSpeeds : "N/A"}
              </span>
            </div>
            <div className="flex items-center gap-2 w-full">
              <span className="font-semibold">Driven Wheels: </span>
              <span>
                {vehicle.drivenWheels != "" ? vehicle.drivenWheels : "N/A"}
              </span>
            </div>
            <div className="flex items-center gap-2 w-full">
              <span className="font-semibold">Vehicle Style: </span>
              <span>
                {vehicle.vehicleStyle != "" ? vehicle.vehicleStyle : "N/A"}
              </span>
            </div>
            <div className="flex items-center gap-2 w-full">
              <span className="font-semibold">Body: </span>
              <span>{vehicle.body != "" ? vehicle.body : "N/A"}</span>
            </div>
            <div className="flex items-center gap-2 w-full">
              <span className="font-semibold">Drivetrain: </span>
              <span>
                {vehicle.drivetrain != "" ? vehicle.drivetrain : "N/A"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4 mt-4">
            <Button
              variant="outline"
              className="h-9 text-xs"
              onClick={() => {
                resetVehicle();
                extraBtnAction && extraBtnAction();
              }}
            >
              Add Vehicle Manually
            </Button>
            <Button
              variant="theme-blue"
              className="h-9 text-xs"
              onClick={continueNext}
            >
              Continue
            </Button>
          </div>
        </div>
      ) : (
        <>
          {heading && (
            <h3
              className={cn(
                "text-lg md:text-xl lg:text-2xl text-theme-blue font-semibold text-center",
                headingClass
              )}
            >
              {heading}
            </h3>
          )}

          {!manuall ? (
            <>
              {helpText && (
                <p className="text-theme-black text-sm font-semibold text-center">
                  {helpText}
                </p>
              )}

              <div className="w-60">
                <Scanner
                  onScan={(data) => {
                    setVin(data[0].rawValue);
                    setManuall(true);
                  }}
                  formats={[
                    "aztec",
                    "code_128",
                    "code_39",
                    "code_93",
                    "codabar",
                    "databar",
                    "databar_expanded",
                    "data_matrix",
                    "dx_film_edge",
                    "ean_13",
                    "ean_8",
                    "itf",
                    "maxi_code",
                    "micro_qr_code",
                    "pdf417",
                    "qr_code",
                    "rm_qr_code",
                    "upc_a",
                    "upc_e",
                    "linear_codes",
                    "matrix_codes",
                    "unknown",
                  ]}
                  components={{
                    onOff: true,
                    zoom: true,
                    finder: true,
                  }}
                />
              </div>

              {vin && (
                <p className="text-theme-black text-xs font-semibold text-center mt-4">
                  {vin}
                </p>
              )}

              {extraInfo && (
                <p className="text-theme-black text-xs font-semibold text-center mt-4">
                  {extraInfo}
                </p>
              )}

              <Button
                variant="theme-blue"
                className="h-9 text-xs"
                onClick={() => {
                  setManuall(true);
                  setVin("");
                }}
              >
                VIN manually
              </Button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3 mt-4">
                <Input
                  className="flex-1"
                  placeholder="Enter VIN"
                  value={vin}
                  onChange={(e) => setVin(e.target.value)}
                />
                <Button
                  variant="theme-blue"
                  className="h-9 text-xs"
                  onClick={fetchVehicle}
                  disabled={loading}
                >
                  {loading ? <PleaseWait /> : "Search"}
                </Button>
              </div>

              {/* <p className="text-theme-black text-xs font-semibold text-center mt-4">
            Incorrect Result?
          </p> */}
              <Button
                variant="theme-blue"
                className="h-8 text-xs mt-4"
                onClick={() => {
                  setManuall(false);
                  setVin("");
                }}
                disabled={loading}
              >
                Scan VIN
              </Button>
            </>
          )}

          {extraBtnText && (
            <Button
              variant="theme-blue"
              className="h-7 text-xs mt-4"
              onClick={extraBtnAction}
              disabled={loading}
            >
              {extraBtnText}
            </Button>
          )}
        </>
      )}
    </div>
  );
}
