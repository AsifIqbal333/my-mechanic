import SaveMechanicContact from "@/components/save-mechanic-contact";
import { Button } from "@/components/ui/button";
import Section from "@/components/website/section";
import { ChevronLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const normalCertificates = [
  "associate_1.jpg",
  "Lexusservice_2.jpg",
  "mastercertified_3.jpg",
  "advanced_4.jpg",
  "GPA_public_5.jpg",
  "AC_public_6.jpg",
  "Emmission_inspector_public_7.jpg",
  "deanslist_8.jpg",
  "eliteoflexus_9.jpg",
];

const acFirstCertificates = [
  "AC_public_6.jpg",
  "associate_1.jpg",
  "Lexusservice_2.jpg",
  "mastercertified_3.jpg",
  "advanced_4.jpg",
  "GPA_public_5.jpg",
  "Emmission_inspector_public_7.jpg",
  "deanslist_8.jpg",
  "eliteoflexus_9.jpg",
];

export default function Qualifications({
  searchParams,
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
  const redirectUrl = searchParams?.redirectUrl as string;
  const isAcService =
    redirectUrl?.includes("ac-recharge") ||
    redirectUrl?.includes("AC%20Repair");

  const certificates = isAcService ? acFirstCertificates : normalCertificates;

  return (
    <Section className="w-full h-full">
      <div className="flex items-center justify-between mt-5">
        <h3 className="text-lg md:text-2xl capitalize">
          technician’s qualifications
        </h3>
        <Link href={redirectUrl ?? "/"} className="">
          <Button
            variant={"theme-blue"}
            size={"sm"}
            className="flex items-center gap-0.5 md:gap-2"
          >
            <ChevronLeft width={18} />
            <span>Back</span>
          </Button>
        </Link>
      </div>

      <SaveMechanicContact />
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-5 mt-10">
        {certificates.map((cert, index) => (
          <div key={index} className="relative w-full h-60 md:h-72">
            <Image
              src={`/certifications/${cert}`}
              alt={cert}
              priority={true}
              fill={true}
              className="rounded-md object-contain md:object-fill"
            />
          </div>
        ))}
      </div>
      <SaveMechanicContact />
    </Section>
  );
}
