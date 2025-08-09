"use client";

import Link from "next/link";
import React from "react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

export default function SaveMechanicContact({
  className,
  theme,
}: {
  className?: string;
  theme?:
    | "link"
    | "default"
    | "theme-blue"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "white"
    | null
    | undefined;
}) {
  // download mechanic vcard
  const downloadMechanicVcard = (e: any) => {
    window.open("https://vcard.link/card/DFsN.vcf", "_blank");
  };

  return (
    <div className={cn("text-center mt-8 mb-5", className)}>
      {/* <Link href="https://vcard.link/card/DFsN.vcf" className="w-full" download> */}
      <Button
        variant={theme ?? "theme-blue"}
        className="h-9 sm:px-10"
        onClick={downloadMechanicVcard}
      >
        Save MyMechanic to Phone Contacts
      </Button>
      {/* </Link> */}
    </div>
  );
}
