"use client";

import React, { useState } from "react";
import { Button } from "../ui/button";
import { CirclePlus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useRecoilState, useResetRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import {
  ActionResponse,
  ModifiedTransport,
  APIResponse,
  UserVehicle,
} from "@/types";
import { toast } from "sonner";
import { Make, Vehicle } from "@/prisma/client";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { transportsData } from "@/atoms/transports";
import Heading from "../website/heading";
import { addUserVehicle } from "@/lib/actions/common";

interface PageProps {
  makes: Make[];
  userId: string;
}

export default function CustomerAddVehicle(props: PageProps) {
  const [loading, setLoading] = useRecoilState(loadingState);
  const [transports, setTranspors] = useRecoilState<Vehicle[]>(transportsData);
  const resetTransports = useResetRecoilState(transportsData);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState("makes");
  const [data, setData] = useState<ModifiedTransport>({
    years: [],
    models: [],
    drives: [],
    cylinders: [],
    transmissions: [],
  });
  const [vehicle, setVehicle] = useState<UserVehicle>({
    make: "",
    model: "",
    year: "",
    transmission: "",
    cylinders: "",
    drive: "",
  });

  // fetch all the transports from database matching the choosen make by customer
  const handleFetchTransports = async (maker: string) => {
    setLoading(true);

    const request = await fetch(`/api/transports?make=${maker}`);
    const response: APIResponse = await request.json();

    if (response.success) {
      const transportsData = response.data ?? [];
      setTranspors(transportsData);
      const allYears: string[] = [];
      // add allYears to array
      transportsData.forEach((transport: Vehicle) => {
        if (!allYears.includes(transport.year!)) {
          allYears.push(transport.year!);
        }
      });

      setData((prev) => ({
        ...prev,
        years: allYears.sort((a: string, b: string) => b.localeCompare(a)),
      }));
    } else {
      toast.error("Something went wrong!");
    }

    setLoading(false);
    setVehicle((prev) => ({ ...prev, make: maker }));
    setStep("years");
  };

  // customer select year, arrange all models from transports data that particular year and make has
  const handleYearSelection = async (year: string) => {
    setLoading(true);
    const transportsWithSameYear = transports.filter(
      (transport: Vehicle) => transport.year === year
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

    const transportsWithSameModels = transports.filter(
      (transport: Vehicle) =>
        transport.model === model && transport.year === vehicle.year
    );

    const cylinders: string[] = [];
    let cylinder: string | null = null;
    const drives: string[] = [];
    let drive: string | null = null;
    const transmissions: string[] = [];

    // arrage unique cylinders,transmissions,drives from transformed transports array
    transportsWithSameModels.forEach((transport) => {
      if (!cylinders.includes(transport.cylinders!)) {
        cylinders.push(transport.cylinders!);
      }
    });

    // check if any of cylinders,transmissions,drives single entry then save its value to vehicle object
    if (cylinders.length == 1) {
      setData((prev) => ({ ...prev, cylinders }));
      cylinder = cylinders[0];
      setVehicle((prev) => ({ ...prev, cylinders: cylinder! }));

      // check if any of drives is not a single entry then show next step, else save vehicle and go to next process
      const transportsWithSameDrive = transportsWithSameModels.filter(
        (transport: Vehicle) => transport.cylinders === cylinder
      );

      // arrage unique drives from transformed transports array
      transportsWithSameDrive.forEach((transport) => {
        if (!drives.includes(transport.drive!)) {
          drives.push(transport.drive!);
        }
      });

      if (drives.length == 1) {
        setData((prev) => ({ ...prev, drives }));
        drive = drives[0];
        setVehicle((prev) => ({ ...prev, drive: drive! }));

        // check if any of transmissions is not a single entry then show next step, else save vehicle and go to next process
        const transportsWithSameTransmission = transportsWithSameDrive.filter(
          (transport: Vehicle) => transport.drive === drive
        );

        // arrage unique trasmissions from transformed transports array
        transportsWithSameTransmission.forEach((transport) => {
          if (!transmissions.includes(transport.transmission!)) {
            transmissions.push(transport.transmission!);
          }
        });

        if (transmissions.length == 1) {
          setData((prev) => ({ ...prev, transmissions }));
          setVehicle((prev) => ({
            ...prev,
            transmission: transmissions[0],
          }));
        }
      }
    }

    // check if any of cylinders is not a single entry then show next step, else save vehicle and go to next process
    if (cylinders.length > 1) {
      setData((prev) => ({ ...prev, cylinders }));
      // setVehicle((prev) => ({ ...prev, model }));
      setStep("engine");

      setLoading(false);
    } else if (drives.length > 1) {
      setData((prev) => ({ ...prev, drives }));
      setStep("drive");

      setLoading(false);
    } else if (transmissions.length > 1) {
      setData((prev) => ({ ...prev, transmissions }));
      setStep("transmission");

      setLoading(false);
    } else {
      setStep("verification");
    }

    setLoading(false);
  };

  // customer select engine size, arrange transmissions,drives from the transports data
  const handleEngineSelection = async (engineSize: string) => {
    setLoading(true);
    setVehicle((prev) => ({ ...prev, cylinders: engineSize }));

    const modifiedTransports = transports.filter(
      (transport: Vehicle) =>
        transport.model === vehicle.model &&
        transport.year === vehicle.year &&
        transport.cylinders === engineSize
    );

    const drives: string[] = [];
    let drive: string | null = null;
    const transmissions: string[] = [];

    // arrage unique transmissions,drives from transformed transports array
    modifiedTransports.forEach((transport) => {
      if (!drives.includes(transport.drive!)) {
        drives.push(transport.drive!);
      }

      // if (!transmissions.includes(transport.transmission!)) {
      //   transmissions.push(transport.transmission!);
      // }
    });

    // check if any of transmissions,drives single entry then save its value to vehicle object
    if (drives.length == 1) {
      setData((prev) => ({ ...prev, drives }));
      drive = drives[0];
      setVehicle((prev) => ({ ...prev, drive: drive! }));

      // check if any of transmissions is not a single entry then show next step, else save vehicle and go to next process
      const transportsWithSameTransmission = transports.filter(
        (transport: Vehicle) =>
          transport.model === vehicle.model &&
          transport.year === vehicle.year &&
          transport.cylinders === engineSize &&
          transport.drive === drive
      );

      // arrage unique trasmissions from transformed transports array
      transportsWithSameTransmission.forEach((transport) => {
        if (!transmissions.includes(transport.transmission!)) {
          transmissions.push(transport.transmission!);
        }
      });

      if (transmissions.length == 1) {
        setData((prev) => ({ ...prev, transmissions }));
        setVehicle((prev) => ({
          ...prev,
          transmission: transmissions[0],
        }));
      }
    }
    // if (transmissions.length == 1) {
    //   setVehicle((prev) => ({ ...prev, transmissions: transmissions[0] }));
    // }

    // check if any of drives is not a single entry then show next step, else save vehicle and go to next process
    if (drives.length > 1) {
      setData((prev) => ({ ...prev, drives }));
      setStep("drive");

      setLoading(false);
    } else if (transmissions.length > 1) {
      setData((prev) => ({ ...prev, transmissions }));
      setStep("transmission");

      setLoading(false);
    } else {
      // await saveVehicle(vehicleData);
      setStep("verification");
    }
    setLoading(false);
  };

  // customer select drive wheel, arrange transmissions from the transports data
  const handleDriveSelection = async (drivenWheels: string) => {
    setLoading(true);

    setVehicle((prev) => ({
      ...prev,
      drive: drivenWheels,
    }));

    const modifiedTransports = transports.filter(
      (transport: Vehicle) =>
        transport.model === vehicle.model &&
        transport.year === vehicle.year &&
        transport.cylinders === vehicle.cylinders &&
        transport.drive === drivenWheels
    );

    const transmissions: string[] = [];

    // arrage unique transmissions from transformed transports array
    modifiedTransports.forEach((transport) => {
      if (!transmissions.includes(transport.transmission!)) {
        transmissions.push(transport.transmission!);
      }
    });

    // check if any of transmissions single entry then save its value to vehicle object
    if (transmissions.length == 1) {
      setVehicle((prev) => ({ ...prev, transmission: transmissions[0] }));
    }

    // check if any of drives is not a single entry then show next step, else save vehicle and go to next process
    if (transmissions.length > 1) {
      setData((prev) => ({ ...prev, transmissions }));
      setStep("transmission");

      setLoading(false);
    } else {
      // adding vehicle to database
      // const vehicleData = {
      //   ...vehicle,
      //   transmissions: transmissions[0],
      // };
      //   await saveVehicle(vehicleData);
      setStep("verification");
    }
    setLoading(false);
  };

  // customer select transmission
  const handleTransmissionSelection = async (transmissions: string) => {
    // setLoading(true);

    setVehicle((prev) => ({
      ...prev,
      transmission: transmissions,
    }));

    setStep("verification");
  };

  // save data to database and fetch mechanics related services
  const saveVehicle = async () => {
    setLoading(true);

    const response: ActionResponse = await addUserVehicle(
      props.userId,
      vehicle
    );

    if (response.success) {
      toast.success("New vehicle added successfully!");
      reset();
      setOpen(false);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  };

  // rest states to default
  const reset = () => {
    resetTransports();
    setData({
      years: [],
      models: [],
      cylinders: [],
      drives: [],
      transmissions: [],
    });

    setVehicle({
      make: "",
      model: "",
      year: "",
      cylinders: "",
      drive: "",
      transmission: "",
    });

    setStep("makes");
  };

  return (
    <>
      <Button
        variant="theme-blue"
        size="sm"
        className="h-8 flex items-center gap-0.5 md:gap-2"
        onClick={() => setOpen(true)}
      >
        <CirclePlus width={18} />
        <span>Add New</span>
      </Button>

      <Dialog open={open}>
        <DialogContent className="max-w-3xl overflow-scroll max-h-[96vh] scrollbar-hide">
          <DialogTitle>
            <p className="text-center text-xl">Add New Vehicle</p>
          </DialogTitle>

          {/* Showing headings start */}
          {step === "makes" && (
            <p className="text-theme-black text-sm font-semibold text-center">
              Select Make
            </p>
          )}
          {step === "years" && (
            <p className="text-theme-black text-sm font-semibold text-center">
              Select {vehicle.make} Year
            </p>
          )}

          {step === "models" && (
            <p className="text-theme-black text-sm font-semibold text-center">
              Select {vehicle.make} {vehicle.year} Model
            </p>
          )}

          {(step === "engine" ||
            step === "drive" ||
            step === "transmission") && (
            <p className="text-theme-black text-sm font-semibold text-center">
              You are about to finish, please provide some additional
              informations about the vehicle
            </p>
          )}
          {/* Showing headings end */}

          {step === "makes" && (
            <>
              <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-5 gap-4 my-10">
                {props.makes.map((make: Make) => (
                  <div
                    key={make.name}
                    className={cn(
                      "flex flex-col items-center gap-4 rounded hover:bg-theme-light-blue/50 p-2 cursor-pointer",
                      vehicle.make === make.name && "bg-theme-light-blue/50"
                    )}
                    onClick={() => handleFetchTransports(make.name)}
                  >
                    <Image
                      src={make.logo}
                      width={100}
                      height={100}
                      className="w-16 object-contain mt-auto"
                      alt={make.name}
                    />
                    <p className="border rounded-full w-[4rem] sm:w-[5.5rem] md:w-28 text-center mt-auto text-[10px] sm:text-sm md:text-base">
                      {make.name}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {step === "years" && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mt-5 mb-10">
                {data.years.length > 0 &&
                  data.years.map((year: string) => (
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
            </>
          )}

          {step === "models" && (
            <>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-x-2 gap-y-5 mt-5 mb-10">
                {data.models.length > 0 &&
                  data.models.map((item: string) => (
                    <Button
                      key={item}
                      variant={vehicle.model === item ? "theme-blue" : "white"}
                      className="h-9 px-10"
                      onClick={() => handleModelSelection(item)}
                    >
                      {item}
                    </Button>
                  ))}
              </div>
            </>
          )}

          {step === "engine" && (
            <>
              <Heading
                title="Select Engine Size"
                className="text-theme-blue lg:text-lg mt-4"
              />
              <div className="flex items-center justify-center flex-wrap gap-2 mt-5 mb-8">
                {data.cylinders.map((item: string) => (
                  <Button
                    key={item}
                    variant={
                      vehicle.cylinders === item ? "theme-blue" : "white"
                    }
                    className="h-9 px-10"
                    onClick={() => handleEngineSelection(item)}
                  >
                    {item}
                  </Button>
                ))}
              </div>
            </>
          )}

          {step === "drive" && (
            <>
              <Heading
                title="Select Drive Wheels"
                className="text-theme-blue lg:text-lg mt-4"
              />
              <div className="flex items-center justify-center flex-wrap gap-2 mt-5 mb-10">
                {data.drives.map((item: string) => (
                  <Button
                    key={item}
                    variant={vehicle.drive === item ? "theme-blue" : "white"}
                    className="h-9 px-10"
                    onClick={() => handleDriveSelection(item)}
                  >
                    {item}
                  </Button>
                ))}
              </div>
            </>
          )}

          {step === "transmission" && (
            <>
              <Heading
                title="Select Transmission"
                className="text-theme-blue lg:text-lg mt-4"
              />
              <div className="flex items-center justify-center flex-wrap gap-2 mt-5 mb-10">
                {data.transmissions.map((item: string) => (
                  <Button
                    key={item}
                    variant={
                      vehicle.transmission === item ? "theme-blue" : "white"
                    }
                    className="h-9 px-10"
                    onClick={() => handleTransmissionSelection(item)}
                  >
                    {item}
                  </Button>
                ))}
              </div>
            </>
          )}

          {step === "verification" && (
            <div className="-mt-5">
              <p className="text-theme-blue text-base font-semibold text-center mb-5 mt-5">
                Please verify vehicle informations
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-x-20">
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
                    {vehicle.cylinders != "" ? vehicle.cylinders : "N/A"}
                  </span>
                </div>
                <div className="flex items-center gap-2 w-full">
                  <span className="font-semibold">Transmission Type: </span>
                  <span>
                    {vehicle.transmission != "" ? vehicle.transmission : "N/A"}
                  </span>
                </div>
                <div className="flex items-center gap-2 w-full">
                  <span className="font-semibold">Driven Wheels: </span>
                  <span>{vehicle.drive != "" ? vehicle.drive : "N/A"}</span>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-4 mt-10">
                <Button
                  variant="secondary"
                  className="h-9 text-xs"
                  onClick={() => {
                    reset();
                    setOpen(false);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="outline"
                  className="h-9 text-xs"
                  onClick={() => setStep("makes")}
                >
                  Edit Vehicle
                </Button>
                <Button
                  variant="theme-blue"
                  className="h-9 text-xs"
                  onClick={saveVehicle}
                >
                  Continue
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
