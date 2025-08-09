"use client";

import Image from "next/image";
import Heading from "./heading";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useRecoilState, useResetRecoilState } from "recoil";
import { serviceState } from "@/atoms/service";
import { ServiceWithQuestion } from "@/types";
import { servicesState } from "@/atoms/services";
import { useEffect } from "react";
import { queryState } from "@/atoms/query";
import { vehicleState } from "@/atoms/vehicle";

export default function Services({
  title,
  className,
  location,
  services,
}: {
  title: string;
  className?: string;
  location?: string;
  services: ServiceWithQuestion[];
}) {
  const [servicesAtom, setServicesAtom] = useRecoilState(servicesState);

  // update services to recoil state
  useEffect(() => {
    setServicesAtom(services);
  }, [services]);

  return (
    <section className={cn("mt-20", className)}>
      <Heading title={title} />

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-5 my-10">
        {services.slice(0, -1).map((service: ServiceWithQuestion) => (
          <ServiceCard key={service.name} service={service} />
        ))}
      </div>
    </section>
  );
}

function ServiceCard({ service }: { service: ServiceWithQuestion }) {
  const router = useRouter();
  const [serviceAtom, setServiceAtom] = useRecoilState(serviceState);
  const resetQuery = useResetRecoilState(queryState);
  const resetVehicle = useResetRecoilState(vehicleState);
  const resetService = useResetRecoilState(serviceState);

  return (
    <div
      className="flex flex-col items-center gap-4 rounded bg-theme-light-blue/50 hover:scale-110 p-2 cursor-pointer"
      onClick={() => {
        resetQuery();
        resetVehicle();
        resetService();
        setServiceAtom((prev) => ({
          ...prev,
          serviceId: service.id,
        }));
        // router.push(`get-estimate?service=${encodeURIComponent(service.slug)}`);
        router.push(`get-estimate`);
      }}
    >
      <div className="w-10 h-10 rounded-full bg-white shadow p-2">
        <Image
          src={service.logo}
          width={100}
          height={100}
          className="w-full object-contain"
          alt={service.name}
        />
      </div>

      <p className="text-center text-xs sm:text-sm text-theme-gray-light">
        {service.name}
      </p>
    </div>
  );
}
