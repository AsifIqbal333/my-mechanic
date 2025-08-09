"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import { Button } from "../ui/button";

interface PageProps {
  className?: string;
  heading: string;
  defaultImage?: string;
  yesSelection?: string;
  noSelection?: string;
  setStep?: any;
  action?: (value: "yes" | "no") => void;
}

export default function OptionSelection({
  className,
  heading,
  defaultImage,
  yesSelection,
  noSelection,
  setStep,
  action,
}: PageProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 shadow p-3 rounded-md mt-5 pb-6",
        className
      )}
    >
      <h5 className="text-theme-black text-sm font-semibold text-center">
        {heading}
      </h5>
      {defaultImage && (
        <div className="relative w-72 h-44 ">
          <Image
            src={`/images/services/${defaultImage}`}
            alt="Default Image"
            priority={true}
            fill={true}
            className="rounded-md"
          />
        </div>
      )}

      <div className="flex gap-5 flex-wrap mt-5">
        <Button
          variant="white"
          className="h-9 px-16 shadow-md"
          onClick={() => action && action("no")}
        >
          No
        </Button>

        <Button
          variant="theme-blue"
          className="px-16 h-9"
          onClick={() => action && action("yes")}
        >
          Yes
        </Button>
      </div>
    </div>
  );
}
