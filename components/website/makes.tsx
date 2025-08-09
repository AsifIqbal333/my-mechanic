"use client";

// import { makes } from "@/data";
import Image from "next/image";
import React from "react";
import Heading from "./heading";
import { useRecoilState, useResetRecoilState } from "recoil";
import { vehicleState } from "@/atoms/vehicle";
import { APIResponse, ModifiedTransport, Years } from "@/types";
import { transportState } from "@/atoms/transport";
import { loadingState } from "@/atoms/loading";
import { Make, Vehicle } from "@/prisma/client";
import { transportsData } from "@/atoms/transports";
import { arrangeYears } from "@/lib/utils";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "../ui/button";
import { serviceState } from "@/atoms/service";
import { queryState } from "@/atoms/query";

export default function Makes({
  title,
  makes,
}: {
  title: string;
  makes: Make[];
}) {
  return (
    <section className="mt-10 md:mt-20">
      <Heading title={title} />

      <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-5 my-10">
        {makes.map((make: Make) => (
          <MakeCard key={make.name} name={make.name} logo={make.logo} />
        ))}
      </div>

      {/* <div className="text-center mt-10">
        <Button
          variant="theme-blue"
          onClick={async () => {
            const request = await fetch("/api/test-email");
            const response = await request.json();
            console.log(response);
          }}
        >
          Send Email
        </Button>
      </div> */}
    </section>
  );
}

function MakeCard({ name, logo }: { name: string; logo: string }) {
  const router = useRouter();
  const [vehicle, setVehicle] = useRecoilState(vehicleState);
  const [data, setData] = useRecoilState<ModifiedTransport>(transportState);
  const [loading, setLoading] = useRecoilState(loadingState);
  const [transports, setTranspors] = useRecoilState<Vehicle[]>(transportsData);
  const resetQuery = useResetRecoilState(queryState);
  const resetVehicle = useResetRecoilState(vehicleState);
  const resetService = useResetRecoilState(serviceState);

  // fetch all the transports from database matching the choosen make by customer
  const handleFetchTransports = async (maker: string) => {
    setLoading(true);

    resetQuery();
    resetVehicle();
    resetService();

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

      // const arrangedData: Years[] = await arrangeYears(allYears);
      // setData((prev) => ({ ...prev, years: arrangedData }));
      setData((prev) => ({
        ...prev,
        years: allYears.sort((a: string, b: string) => b.localeCompare(a)),
      }));
      // setVehicle((prev) => ({ ...prev, make: maker, type: "manual" }));
      setVehicle((prev) => ({ ...prev, type: "manual" }));

      router.push(`/get-estimate?make=${maker}`);
    } else {
      toast.error("Something went wrong!");
    }

    setLoading(false);
  };

  return (
    <div
      className="flex flex-col items-center gap-4 rounded hover:bg-theme-light-blue/50 p-2 cursor-pointer"
      onClick={() => handleFetchTransports(name)}
    >
      <Image
        src={logo}
        width={100}
        height={100}
        className="w-16 md:w-16 object-contain mt-auto"
        alt={name}
      />
      <p className="border rounded-full w-[4.5rem] sm:w-[5.5rem] md:w-28 text-center mt-auto text-[10px] text-xs sm:text-sm md:text-base">
        {name}
      </p>
    </div>
  );
}
