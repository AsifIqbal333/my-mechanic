"use client";

import { useEffect, useState } from "react";
import Heading from "./heading";
import Image from "next/image";
import { Button } from "../ui/button";
import { Make, Vehicle } from "@/prisma/client";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import {
  APIResponse,
  ModifiedTransport,
  ServiceWithQuestion,
  UserVehicles,
  VehicleData,
  Years,
} from "@/types";
import { toast } from "sonner";
import { vehicleState } from "@/atoms/vehicle";
import { cn } from "@/lib/utils";
import { queryState } from "@/atoms/query";
import { addVehicle } from "@/lib/actions/common";
import NextButton from "../next-button";
import BackButton from "../back-button";
import { transportState } from "@/atoms/transport";
import { transportsData } from "@/atoms/transports";
import { serviceState } from "@/atoms/service";
import { servicesState } from "@/atoms/services";
import ChooseVehicleDialog from "./choose-vehicle-dialog";
import { useSearchParams } from "next/navigation";
import { isUploadEstimateState } from "@/atoms/upload-estimate";

export default function ManualVehicle({
  title,
  successAction,
  setBaseStep,
  type,
  selectionType,
  currentStep,
}: {
  title: string;
  successAction?: (services: ServiceWithQuestion[]) => void;
  setBaseStep: (step: string) => void;
  type: string;
  selectionType?: "get-estimate" | "upload-estimate";
  currentStep?: string;
}) {
  const [vehicle, setVehicle] = useRecoilState(vehicleState);
  const [step, setStep] = useState(() => {
    return currentStep === "verification" ? "verification" : "makes";
  });
  // const [transports, setTranspors] = useState<Transport[]>([]);
  const [transports, setTranspors] = useRecoilState<Vehicle[]>(transportsData);
  const [data, setData] = useRecoilState<ModifiedTransport>(transportState);
  const [loading, setLoading] = useRecoilState(loadingState);
  const [query] = useRecoilState(queryState);
  const [service, setService] = useRecoilState(serviceState);
  const [services, setServices] = useRecoilState(servicesState);
  const [isUploadEstimate, setIsUploadEstimate] = useRecoilState(
    isUploadEstimateState
  );
  const [makes, setMakes] = useState<Make[]>(service.makes);
  const [openDialoge, setOpenDialoge] = useState(false);
  const [userVehicles, setUserVehicles] = useState<UserVehicles[]>([]);
  const searchParams = useSearchParams();
  const make = searchParams.get("make");

  // check user has already saved vehicles so show to choose one of them
  useEffect(() => {
    const fetchUserVehicles = async () => {
      setLoading(true);
      const request = await fetch(`/api/transports/user`);
      const response: APIResponse = await request.json();
      const allMakes = makes.map((make) => make.name);
      const filteredMakes = response.data.filter((vehicle: UserVehicles) =>
        allMakes.includes(vehicle.make)
      );

      if (filteredMakes.length > 0) {
        setUserVehicles(filteredMakes);
        setOpenDialoge(true);
      }

      setLoading(false);
    };

    // only run when creating job request
    if (service.requestIds.length == 0 && make === null) {
      fetchUserVehicles();
    }
  }, []);

  // if user has select make from the make list on homepage then redirect him to years step
  useEffect(() => {
    if (make) {
      setVehicle((prev) => ({ ...prev, make }));
      setStep("years");
    }
  }, [make]);

  // fetch all the transports from database matching the choosen make by customer
  const handleFetchTransports = async (maker: string) => {
    setLoading(true);
    await getVehicles(maker);
    setLoading(false);
    setVehicle((prev) => ({ ...prev, make: maker, type: "manual" }));
    setStep("years");
  };

  // get transports from database for make
  const getVehicles = async (maker: string) => {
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
      // sort years from higher to lower
      // console.log(allYears.sort(a:string, b:string));

      // const arrangedData: Years[] = await arrangeYears(allYears);
      // setData((prev) => ({ ...prev, years: arrangedData }));
      setData((prev) => ({
        ...prev,
        years: allYears.sort((a: string, b: string) => b.localeCompare(a)),
      }));
    } else {
      toast.error("Something went wrong!");
    }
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
      // if (!transmissions.includes(transport.transmission!)) {
      //   transmissions.push(transport.transmission!);
      // }
      // if (!drives.includes(transport.drive!)) {
      //   drives.push(transport.drive!);
      // }
    });

    // check if any of cylinders,transmissions,drives single entry then save its value to vehicle object
    if (cylinders.length == 1) {
      setData((prev) => ({ ...prev, cylinders }));
      cylinder = cylinders[0];
      setVehicle((prev) => ({ ...prev, engineSize: cylinder! }));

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
        setVehicle((prev) => ({ ...prev, drivenWheels: drive! }));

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
            transmissionType: transmissions[0],
          }));
        }
      }
    }

    // if (transmissions.length == 1) {
    //   setVehicle((prev) => ({ ...prev, transmissionType: transmissions[0] }));
    // }
    // if (drives.length == 1) {
    //   setVehicle((prev) => ({ ...prev, drivenWheels: drives[0] }));
    // }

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
      // adding vehicle to database
      // const vehicleData = {
      //   ...vehicle,
      //   model,
      //   engineSize: cylinders[0],
      //   transmissionType: transmissions[0],
      //   drivenWheels: drives[0],
      // };

      // await saveVehicle(vehicleData);
      setStep("verification");
    }

    setLoading(false);
  };

  // customer select engine size, arrange transmissions,drives from the transports data
  const handleEngineSelection = async (engineSize: string) => {
    setLoading(true);
    setVehicle((prev) => ({ ...prev, engineSize }));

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
      setVehicle((prev) => ({ ...prev, drivenWheels: drive! }));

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
          transmissionType: transmissions[0],
        }));
      }
    }
    // if (transmissions.length == 1) {
    //   setVehicle((prev) => ({ ...prev, transmissionType: transmissions[0] }));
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
      // adding vehicle to database
      // const vehicleData = {
      //   ...vehicle,
      //   transmissionType: transmissions[0],
      //   drivenWheels: drives[0],
      // };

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
      drivenWheels,
    }));

    const modifiedTransports = transports.filter(
      (transport: Vehicle) =>
        transport.model === vehicle.model &&
        transport.year === vehicle.year &&
        transport.cylinders === vehicle.engineSize &&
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
      setVehicle((prev) => ({ ...prev, transmissionType: transmissions[0] }));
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
      //   transmissionType: transmissions[0],
      // };
      //   await saveVehicle(vehicleData);
      setStep("verification");
    }
    setLoading(false);
  };

  // customer select transmission
  const handleTransmissionSelection = async (transmissionType: string) => {
    // setLoading(true);

    setVehicle((prev) => ({
      ...prev,
      transmissionType,
    }));

    setStep("verification");

    // adding vehicle to database
    // const vehicleData = {
    //   ...vehicle,
    //   transmissionType: transmissionType,
    // };

    // await saveVehicle(vehicleData);
  };

  // save data to database and fetch mechanics related services
  const saveVehicle = async () => {
    setLoading(true);
    // console.log(selectionType);

    // if vehicle selection is for get-estimete
    if (selectionType === "get-estimate") {
      const transport = JSON.stringify({
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        transmission: vehicle.transmissionType,
        cylinders: vehicle.engineSize,
        drive: vehicle.drivenWheels,
        mechanicsIds: service.mechanicsIds,
      });
      const request = await fetch(
        `/api/mechanic/transport?query=${encodeURIComponent(transport)}`
      );
      const response = await request.json();

      // successfully found transport
      if (response.success && response.data && response.data.id) {
        const transposrtId = response.data.id;
        // find services from transport and mechanics ids
        const searchQuery = JSON.stringify({
          transposrtId,
          mechanicsIds: service.mechanicsIds,
          type,
        });
        const serviceRequest = await fetch(
          `/api/mechanic/services?query=${encodeURIComponent(searchQuery)}`
        );

        const servicesResponse: {
          success: boolean;
          data: {
            services: ServiceWithQuestion[];
            mechanicsIds: string[];
          };
          message?: string;
        } = await serviceRequest.json();

        // update mechanicsIds list
        if (servicesResponse.success) {
          setService((state) => ({
            ...state,
            mechanicsIds: servicesResponse.data.mechanicsIds,
          }));
        }

        if (
          servicesResponse.success &&
          servicesResponse.data.services.length > 0
        ) {
          setServices(servicesResponse.data.services);

          // service fetched successfully, now add vehicle query to database
          // const vehicleInfo = await addVehicle({
          //   vehicleId: vehicle.vehicleId,
          //   make: vehicle.make,
          //   model: vehicle.model,
          //   year: vehicle.year,
          //   engineSize: vehicle.engineSize,
          //   // engineType: data.engineType,
          //   transmissionType: vehicle.transmissionType,
          //   drivenWheels: vehicle.drivenWheels,
          //   queryId: query.queryId,
          // });

          // if (vehicleInfo.success) {
          //   setVehicle((prev) => ({
          //     ...prev,
          //     vehicleId: vehicleInfo.id as string,
          //     type: "manual",
          //   }));

          //   successAction && successAction(servicesResponse.data.services);
          // } else {
          //   toast.error(vehicleInfo.message);
          // }

          setVehicle((prev) => ({
            ...prev,
            vehicleId: transposrtId,
            type: "manual",
          }));
          successAction && successAction(servicesResponse.data.services);
        } else {
          // no services found
          // toast.error(servicesResponse.message);
          setBaseStep("service");
          setIsUploadEstimate(true);
        }
      } else {
        toast.error(response.message);
      }
    } else {
      // if vehicle selection is for upload-estimete
      // service fetched successfully, now add vehicle query to database
      const vehicleInfo = await addVehicle({
        vehicleId: vehicle.vehicleId,
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        engineSize: vehicle.engineSize,
        // engineType: data.engineType,
        transmissionType: vehicle.transmissionType,
        drivenWheels: vehicle.drivenWheels,
        queryId: query.queryId,
      });

      if (vehicleInfo.success) {
        setVehicle((prev) => ({
          ...prev,
          vehicleId: vehicleInfo.id as string,
          type: "manual",
        }));

        successAction && successAction([]);
      } else {
        toast.error(vehicleInfo.message);
      }
    }

    setLoading(false);
  };

  // move to previuos step
  const moveToPreviousStep = () => {
    if (step === "makes") {
      setBaseStep("location");
    }

    if (step === "years") {
      setStep("makes");
    }

    if (step === "models") {
      setStep("years");
    }

    if (step === "engine") {
      setStep("models");
    }

    if (step === "drive") {
      setStep("engine");
    }

    if (step === "transmission") {
      setStep("drive");
    }

    if (step === "verification") {
      setStep("transmission");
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
      if (data.cylinders.length > 0) {
        setStep("engine");
      } else {
        handleModelSelection(vehicle.model);
      }
    }

    if (step === "engine" && vehicle.engineSize !== "") {
      if (data.drives.length > 0) {
        setStep("drive");
      } else {
        handleEngineSelection(vehicle.engineSize);
      }
    }

    if (step === "drive" && vehicle.drivenWheels !== "") {
      if (data.transmissions.length > 0) {
        setStep("transmission");
      } else {
        handleDriveSelection(vehicle.drivenWheels);
      }
    }

    if (step === "transmission" && vehicle.transmissionType !== "") {
      setStep("verification");
    }
  };
  // check if previous button is disabled or not
  const isBackButtonDisabled = () => {
    if (step === "verification" && data.transmissions.length === 0) {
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

    if (step === "engine") {
      return vehicle.engineSize === "";
    }

    if (step === "drive") {
      return vehicle.drivenWheels === "";
    }

    if (step === "transmission") {
      return vehicle.transmissionType === "";
    }

    if (step === "verification") {
      return true;
    }

    return false;
  };

  return (
    <>
      {/* {step !== "engine" && step !== "drive" && step !== "transmission" && (
        <Heading title={title} className="text-theme-blue lg:text-2xl" />
      )} */}
      {title !== "" && (
        <Heading title={title} className="text-theme-blue lg:text-2xl" />
      )}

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

      {(step === "engine" || step === "drive" || step === "transmission") && (
        <p className="text-theme-black text-sm font-semibold text-center">
          You are about to finish, please provide some additional informations
          about the vehicle
        </p>
      )}
      {/* Showing headings end */}

      {step === "makes" && (
        <>
          <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-5 gap-4 my-10">
            {makes.map((make: Make) => (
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

      {/* {step === "years" && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mt-5 mb-10">
            {data.years.length > 0 &&
              data.years.map((item: { years: string; models: string[] }) => (
                <div key={item.years}>
                  <Button
                    variant="theme-blue"
                    className="h-9 px-10 w-full cursor-default"
                  >
                    {item.years}
                  </Button>
                  <div className="flex flex-col gap-5 mt-5">
                    {item.models.map((model: string) => (
                      <Button
                        key={model}
                        variant={
                          vehicle.year === model ? "theme-blue" : "white"
                        }
                        className="h-9 px-10"
                        onClick={() => handleYearSelection(model)}
                      >
                        {model}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
          </div>
          <div className="flex flex-wrap gap-4">
            {vehicle.make !== "" && (
              <BackButton onClick={() => setStep("makes")} />
            )}
            {vehicle.year !== "" && (
              <NextButton onClick={() => setStep("models")} />
            )}
          </div>
        </>
      )} */}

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
                variant={vehicle.engineSize === item ? "theme-blue" : "white"}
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
                variant={vehicle.drivenWheels === item ? "theme-blue" : "white"}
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
                  vehicle.transmissionType === item ? "theme-blue" : "white"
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
                {vehicle.engineSize != "" ? vehicle.engineSize : "N/A"}
              </span>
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
              <span className="font-semibold">Driven Wheels: </span>
              <span>
                {vehicle.drivenWheels != "" ? vehicle.drivenWheels : "N/A"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4 mt-10">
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

      <div className="flex items-center justify-between w-full">
        <BackButton
          onClick={moveToPreviousStep}
          disabled={isBackButtonDisabled()}
        />

        <NextButton
          onClick={moveToNextStep}
          disabled={isNextButtonDisabled()}
        />
      </div>

      {openDialoge && (
        <ChooseVehicleDialog
          open={openDialoge}
          onClose={() => {
            setOpenDialoge(false);
            setUserVehicles([]);
          }}
          onSelect={async (id: string) => {
            const item = userVehicles.find((v) => v.id === id);
            if (item) {
              setLoading(true);

              await getVehicles(item.make);

              setVehicle((prev) => ({
                ...prev,
                make: item.make,
                model: item.model,
                year: item.year,
                engineSize: item.cylinders,
                transmissionType: item.transmission,
                drivenWheels: item.drive,
              }));
              setLoading(false);
              setStep("verification");
            }

            setOpenDialoge(false);
            setUserVehicles([]);
          }}
          vehicles={userVehicles}
        />
      )}
    </>
  );
}
