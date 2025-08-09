"use client";

import Section from "@/components/website/section";
import { onsiteServices } from "@/data";
import { cn } from "@/lib/utils";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import QualificationDialog from "@/components/website/qualification-dialog";
import { useRecoilState, useResetRecoilState } from "recoil";
import { serviceState } from "@/atoms/service";
import { ServiceProps, ServiceWithQuestion } from "@/types";
import { useRouter } from "next/navigation";
import { servicesState } from "@/atoms/services";

export default function OnsiteServices({
  services,
}: {
  services: ServiceWithQuestion[];
}) {
  const [service, setService] = useState("");
  const [openDialoge, setOpenDialoge] = useState(false);
  const [state, setState] = useRecoilState(serviceState);
  const [servicesAtom, setServicesAtom] = useRecoilState(servicesState);
  const resetService = useResetRecoilState(serviceState);
  const router = useRouter();

  useEffect(() => {
    setServicesAtom(services);
  }, [services]);

  return (
    <Section className="max-w-3xl w-full">
      <>
        <div className="flex flex-col items-center justify-center mt-10">
          <h3 className="text-lg lg:text-3xl font-semibold text-theme-blue">
            On-site Services
          </h3>

          <div className="grid grid-cols-2 gap-5 mt-8">
            {services.map((item) => (
              <ServiceCard
                key={item.id}
                item={item}
                service={service}
                onClick={() => {
                  resetService();
                  setService(item.slug);
                  setState((prev) => ({
                    ...prev,
                    serviceId: item.id,
                  }));
                  setOpenDialoge(true);
                  // router.push(`/on-site-services/${item.slug}`);
                }}
              />
            ))}
          </div>

          {/* <div className="text-center mt-8">
          <Button
            variant="theme-blue"
            size="sm"
            disabled={!service}
            onClick={() => setOpenDialoge(true)}
          >
            Selected
          </Button>
        </div> */}
        </div>

        <QualificationDialog
          open={openDialoge}
          skipUrl={`on-site-services/${service}`}
          sureUrl={`qualifications?redirectUrl=${encodeURIComponent(
            `/on-site-services/${service}`
          )}`}
        />
      </>
    </Section>
  );
}

function ServiceCard({
  item,
  service,
  onClick,
}: {
  item: ServiceWithQuestion;
  service: string;
  onClick: any;
}) {
  return (
    <div
      className={cn(
        "p-3 rounded shadow relative cursor-pointer",
        item.slug === service && "border border-theme-blue"
      )}
      onClick={onClick}
    >
      <div className="flex flex-col items-center justify-center">
        {/* w-28 h-28 */}
        <div className="relative w-12 h-12 sm:w-20 sm:h-20 md:w-28 md:h-28">
          <Image
            src={item.logo}
            alt={item.name!}
            priority={true}
            fill={true}
            className="rounded-md object-contain"
          />
        </div>

        <h5 className="text-[11px] text-xs sm:text-sm md:text-base font-semibold mt-2 text-center">
          {item.name}
        </h5>
        {/* {item.description !== "" && (
          <p className="text-theme-gray text-xs text-center mt-2">
            {item.description}
          </p>
        )} */}
      </div>
    </div>
  );
}
