"use client";

import { Make, ShadeSize } from "@/prisma/client";
import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { Button } from "./ui/button";
import BackButton from "./back-button";
import NextButton from "./next-button";
import { FilePenLine } from "lucide-react";
import { A1ShadeContent } from "@/types";

interface PageProps {
  makes: Make[];
  shadeSizes: ShadeSize[];
  content: A1ShadeContent;
}

interface ModifiedTransport {
  years: string[];
  models: string[];
  doors: string[];
}

interface Vehicle {
  make: string;
  year: string;
  model: string;
  door: string;
  cSeriesSize: string;
  cSeriesPrice: string;
  dSeriesSize: string;
  dSeriesPrice: string;
  size: string;
  sizePrice: string;
}
type ShadeSeriesSize =
  | "D0"
  | "D1"
  | "D2"
  | "D3"
  | "D4"
  | "D5"
  | "D6"
  | "C0"
  | "C1"
  | "C2"
  | "C3"
  | "C4"
  | "C5"
  | "C6"
  | "Small"
  | "Medium"
  | "Large"
  | "XL"
  | "3-X-L"
  | "XS"
  | "XXL";

export default function FindYourSize(props: PageProps) {
  const [loading, setLoading] = useRecoilState(loadingState);
  const [vehicle, setVehicle] = useState<Vehicle>({
    make: "",
    year: "",
    model: "",
    door: "",
    cSeriesSize: "",
    cSeriesPrice: "",
    dSeriesSize: "",
    dSeriesPrice: "",
    size: "",
    sizePrice: "",
  });
  const [step, setStep] = useState("makes");
  const [data, setData] = useState<ModifiedTransport>({
    years: [],
    models: [],
    doors: [],
  });
  const [transports, setTranspors] = useState<ShadeSize[]>([]);

  // fetch all the vehicles from shade size data matching the choosen make by customer and arrange years
  const handleMakeSelection = async (makeName: string) => {
    setLoading(true);

    const transportsData = props.shadeSizes.filter(
      (item) => item.make === makeName
    );
    setTranspors(transportsData);
    const allYears: string[] = [];
    // add allYears to array
    transportsData.forEach((transport: ShadeSize) => {
      if (!allYears.includes(transport.year!)) {
        allYears.push(transport.year!);
      }
    });

    setData((prev) => ({
      ...prev,
      years: allYears.sort((a: string, b: string) => b.localeCompare(a)),
    }));
    setVehicle((prev) => ({ ...prev, make: makeName }));

    setLoading(false);

    setStep("years");
  };

  // customer select year, arrange all models from transports data that particular year and make has
  const handleYearSelection = async (year: string) => {
    setLoading(true);
    const transportsWithSameYear = transports.filter(
      (transport: ShadeSize) => transport.year === year
    );

    // arrage unique models from transformed transports array
    const models: string[] = [];
    transportsWithSameYear.forEach((transport) => {
      if (!models.includes(transport.model!)) {
        models.push(transport.model!);
      }
    });

    setData((prev) => ({ ...prev, models: models.sort() }));
    setVehicle((prev) => ({ ...prev, year }));
    setStep("models");
    setLoading(false);
  };

  // customer select model, arrange cylinders,transmissions,drives from the transports data
  const handleModelSelection = async (model: string) => {
    setLoading(true);

    setVehicle((prev) => ({ ...prev, model }));

    const selectedVehicle = transports.find(
      (transport: ShadeSize) =>
        transport.model === model && transport.year === vehicle.year
    );

    if (selectedVehicle) {
      setVehicle((prev) => ({
        ...prev,
        size: selectedVehicle.size!,
        sizePrice: selectedVehicle.sizePrice ?? "0",
        dSeriesSize: selectedVehicle.dSeriesSize!,
        dSeriesPrice: selectedVehicle.dSeriesPrice ?? "0",
        cSeriesSize: selectedVehicle.cSeriesSize!,
        cSeriesPrice: selectedVehicle.cSeriesPrice ?? "0",
      }));
    }

    setStep("verification");
    setLoading(false);
  };

  // move to previuos step
  const moveToPreviousStep = () => {
    if (step === "makes") {
      setStep("makes");
    }

    if (step === "years") {
      setStep("makes");
    }

    if (step === "models") {
      setStep("years");
    }

    if (step === "verification") {
      setStep("models");
    }

    if (step === "shadeSize") {
      setStep("verification");
    }
  };

  // move to next step
  const moveToNextStep = () => {
    if (step === "makes" && vehicle.make !== "") {
      setStep("years");
    }

    if (step === "years" && vehicle.year !== "") {
      if (data.models.length > 0) {
        setStep("models");
      } else {
        handleYearSelection(vehicle.year);
      }
    }

    if (step === "models" && vehicle.model !== "") {
      setStep("verification");
    }
  };

  // check if previous button is disabled or not
  const isBackButtonDisabled = () => {
    if (step === "makes") {
      return true;
    }
    if (step === "verification" && data.models.length === 0) {
      return true;
    }

    return false;
  };

  // check if next button is disabled or not
  const isNextButtonDisabled = () => {
    if (step === "makes") {
      return vehicle.make === "";
    }

    if (step === "years") {
      return vehicle.year === "";
    }

    if (step === "models") {
      return vehicle.model === "";
    }

    if (step === "door") {
      return vehicle.door === "";
    }

    if (step === "verification" || step === "shadeSize") {
      return true;
    }

    return false;
  };

  const showSize = (size: ShadeSeriesSize) => {
    const notAvaialableSizes = ["D5", "D6", "C5", "C6"];
    return !notAvaialableSizes.includes(size);
  };

  const shadeVarients = [
    {
      size: "D0",
      varientId: "44557565362454",
    },
    {
      size: "D1",
      varientId: "44557565395222",
    },
    {
      size: "D2",
      varientId: "44557565427990",
    },
    {
      size: "D3",
      varientId: "44557565460758",
    },
    {
      size: "D4",
      varientId: "44557565493526",
    },
    {
      size: "D5",
      varientId: "44557565526294",
    },
    {
      size: "Small",
      varientId: "44550417809686",
    },
    {
      size: "Medium",
      varientId: "44550417842454",
    },
    {
      size: "Large",
      varientId: "44550417875222",
    },
    {
      size: "XL",
      varientId: "44550417907990",
    },
    {
      size: "3-X-L",
      varientId: "44550418006294",
    },
    {
      size: "XS",
      varientId: "44550417776918",
    },
    {
      size: "XXL",
      varientId: "44550417940758",
    },
    {
      size: "C0",
      varientId: "44557548781846",
    },
    {
      size: "C1",
      varientId: "44557548814614",
    },
    {
      size: "C2",
      varientId: "44557548847382",
    },
    {
      size: "C3",
      varientId: "44557548880150",
    },
    {
      size: "C4",
      varientId: "44557548912918",
    },
    {
      size: "C5",
      varientId: "44557548945686",
    },
    {
      size: "C6",
      varientId: "44557548978454",
    },
  ];

  // handle redirect when buy button clicked
  const handleRedirect = (size: ShadeSeriesSize) => {
    const varient = shadeVarients.find((item) => item.size === size);

    const targetUrl = varient
      ? `https://a1shades.com/cart/${varient.varientId}:1`
      : `https://a1shades.com/search?q=Car&filter.v.option.size=${size}`;

    if (typeof window !== "undefined") {
      const topWindow = window.top;
      // Check that topWindow exists and isn't the same as the iframe window
      if (topWindow && topWindow !== window.self) {
        topWindow.location.href = targetUrl;
      } else {
        window.location.href = targetUrl;
      }
    }
  };

  return (
    <div
      // md:h-screen
      className={cn(
        "w-full max-w-md h-auto mx-auto my-5",
        step === "makes" && "max-w-3xl",
        step === "years" && "max-w-3xl",
        step === "models" && "",
        step === "verification" && ""
      )}
    >
      <div className="flex flex-col items-center justify-center h-full w-full">
        <div className="border rounded-lg shadow p-5 w-full">
          <Heading step={step} vehicle={vehicle} />

          {step === "makes" && (
            <SelectMake
              makes={props.makes}
              vehicle={vehicle}
              handleMakeSelection={handleMakeSelection}
            />
          )}

          {step === "years" && (
            <SelectYear
              years={data.years}
              vehicle={vehicle}
              handleYearSelection={handleYearSelection}
            />
          )}

          {step === "models" && (
            <SelectModel
              models={data.models}
              vehicle={vehicle}
              handleModelSelection={handleModelSelection}
            />
          )}

          {step === "verification" && (
            <div className="-mt-5">
              <div className="flex items-center justify-between">
                <p className="text-theme-blue text-base font-semibold text-center mb-5 mt-5">
                  {props.content.verifyVehicle}
                </p>
                <FilePenLine
                  size={18}
                  className="text-theme-blue cursor-pointer"
                  onClick={() => setStep("makes")}
                />
              </div>
              {/* md:grid-cols-2  md:gap-x-20 */}
              <div className="grid grid-cols-3 gap-4 mb-5">
                <span className="text-center font-semibold">
                  {vehicle.make != "" ? vehicle.make : "N/A"}
                </span>
                <span className="text-center font-semibold">
                  {vehicle.year != "" ? vehicle.year : "N/A"}
                </span>
                <span className="text-center font-semibold">
                  {vehicle.model != "" ? vehicle.model : "N/A"}
                </span>
                {/* <div className="flex items-center gap-2 w-full">
                  <span className="font-semibold">Make: </span>
                  <span>{vehicle.make != "" ? vehicle.make : "N/A"}</span>
                </div>
                <div className="flex items-center gap-2 w-full">
                  <span className="font-semibold">Year: </span>
                  <span>{vehicle.year != "" ? vehicle.year : "N/A"}</span>
                </div>
                <div className="flex items-center gap-2 w-full">
                  <span className="font-semibold">Model: </span>
                  <span>{vehicle.model != "" ? vehicle.model : "N/A"}</span>
                </div> */}
              </div>
              <div className="pt-5 border-t">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-theme-blue text-sm md:text-base font-semibold text-center">
                    {props.content.shadeFound}
                  </p>
                  <span className="text-theme-blue text-xs">
                    {props.content.shippingText}
                  </span>
                </div>

                {showSize(vehicle.cSeriesSize as ShadeSeriesSize) && (
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-4/6 border p-2 rounded-lg space-y-1">
                      <div className="flex items-center justify-between ">
                        <span className="font-semibold text-xl">
                          {vehicle.cSeriesSize}
                        </span>
                        <span className="font-semibold text-xl">
                          ${vehicle.cSeriesPrice}
                        </span>
                      </div>
                      <p className="text-xs text-theme-blue">
                        {props.content.cSizeDescription}
                      </p>
                    </div>
                    <div className="w-16 h-px bg-gray-300" />
                    <Button
                      variant="theme-blue"
                      size={"xs"}
                      onClick={() =>
                        handleRedirect(vehicle.cSeriesSize as ShadeSeriesSize)
                      }
                      className="px-5"
                    >
                      Buy
                    </Button>
                  </div>
                )}

                {showSize(vehicle.dSeriesSize as ShadeSeriesSize) && (
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-4/6 border p-2 rounded-lg space-y-1">
                      <div className="flex items-center justify-between ">
                        <span className="font-semibold text-xl">
                          {vehicle.dSeriesSize}
                        </span>
                        <span className="font-semibold text-xl">
                          ${vehicle.dSeriesPrice}
                        </span>
                      </div>
                      <p className="text-xs text-theme-blue">
                        {props.content.dSizeDescription}
                      </p>
                    </div>
                    <div className="w-16 h-px bg-gray-300" />
                    <Button
                      variant="theme-blue"
                      size={"xs"}
                      onClick={() =>
                        handleRedirect(vehicle.dSeriesSize as ShadeSeriesSize)
                      }
                      className="px-5"
                    >
                      Buy
                    </Button>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="w-4/6 border p-2 rounded-lg space-y-1">
                    <div className="flex items-center justify-between ">
                      <span className="font-semibold text-xl">
                        {vehicle.size}
                      </span>
                      <span className="font-semibold text-xl">
                        ${vehicle.sizePrice}
                      </span>
                    </div>
                    <p className="text-xs text-theme-blue">
                      {props.content.sizeDescription}
                    </p>
                  </div>
                  <div className="w-full max-w-16 h-px bg-gray-300" />
                  <Button
                    variant="theme-blue"
                    size={"xs"}
                    // onClick={() =>
                    //   router.push(
                    //     `https://a1shades.com/search?q=Car&filter.v.option.size=${vehicle.size}`
                    //   )
                    // }
                    onClick={() =>
                      handleRedirect(vehicle.size as ShadeSeriesSize)
                    }
                    className="px-5"
                  >
                    Buy
                  </Button>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-center gap-5 w-full mt-10">
            <BackButton
              onClick={moveToPreviousStep}
              disabled={isBackButtonDisabled()}
            />

            <NextButton
              onClick={moveToNextStep}
              disabled={isNextButtonDisabled()}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function Heading({ step, vehicle }: { step: string; vehicle: Vehicle }) {
  return (
    <p
      className={cn(
        "text-theme-black text-sm font-semibold text-center",
        step === "verification" || step === "shadeSize" ? "" : "mb-8"
      )}
    >
      {step === "makes" && "Select Make"}
      {step === "years" && `Select ${vehicle.make} Year`}
      {step === "models" && `Select ${vehicle.make} ${vehicle.year} Model`}
    </p>
  );
}

function SelectMake({
  makes,
  vehicle,
  handleMakeSelection,
}: {
  makes: Make[];
  vehicle: Vehicle;
  handleMakeSelection: (makeName: string) => Promise<void>;
}) {
  return (
    <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-5 gap-4">
      {makes.map((make: Make) => (
        <div
          key={make.name}
          className={cn(
            "flex flex-col items-center gap-4 rounded hover:bg-theme-light-blue/50 p-2 cursor-pointer",
            vehicle.make === make.name && "bg-theme-light-blue/50"
          )}
          onClick={() => handleMakeSelection(make.name)}
        >
          <Image
            src={make.logo}
            width={100}
            height={100}
            className="w-12 object-contain mt-auto"
            alt={make.name}
          />
          <p className="border rounded-full w-[4rem] sm:w-[5.5rem] md:w-28 text-center mt-auto text-[10px] sm:text-sm md:text-base">
            {make.name}
          </p>
        </div>
      ))}
    </div>
  );
}

function SelectYear({
  years,
  vehicle,
  handleYearSelection,
}: {
  years: string[];
  vehicle: Vehicle;
  handleYearSelection: (year: string) => Promise<void>;
}) {
  return years.length > 0 ? (
    // mt-5 mb-10
    <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
      {years.map((year: string) => (
        <Button
          key={year}
          variant={vehicle.year === year ? "theme-blue" : "white"}
          className="h-9 px-10"
          onClick={() => handleYearSelection(year)}
        >
          {year}
        </Button>
      ))}
    </div>
  ) : (
    <DataNotFound />
  );
}

function SelectModel({
  models,
  vehicle,
  handleModelSelection,
}: {
  models: string[];
  vehicle: Vehicle;
  handleModelSelection: (model: string) => Promise<void>;
}) {
  return models.length > 0 ? (
    //  mt-5 mb-10
    // grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-x-2 gap-y-5
    <div className="flex items-center flex-wrap gap-3">
      {models.map((item: string) => (
        <Button
          key={item}
          variant={vehicle.model === item ? "theme-blue" : "white"}
          className="h-9 text-sm px-5"
          onClick={() => handleModelSelection(item)}
        >
          {item}
        </Button>
      ))}
    </div>
  ) : (
    <DataNotFound />
  );
}

function DataNotFound() {
  return (
    <p className="mt-5 mb-10 text-theme-blue text-center w-full">
      No data found
    </p>
  );
}
