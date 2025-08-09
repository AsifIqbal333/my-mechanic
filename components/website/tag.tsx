"use client";

import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import ExampleImages from "./example-images";
import { useState } from "react";
import TagForm from "../forms/tag";

interface PageProps {
  className?: string;
  headingClass?: string;
  heading?: string;
  extraInfo?: string;
  extraBtnText?: string;
  backBtnAction?: () => void;
  successAction?: () => void;
  defaultImages?: string[];
}

export default function Tag({
  className,
  headingClass,
  heading,
  extraInfo,
  extraBtnText,
  backBtnAction,
  successAction,
  defaultImages,
}: PageProps) {
  const [step, setStep] = useState("info");

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 shadow p-3 rounded-md mt-5 pb-6",
        className
      )}
    >
      {step === "info" ? (
        <>
          {defaultImages && defaultImages?.length > 0 && (
            <ExampleImages
              heading="Example"
              className="-mt-8"
              images={defaultImages}
            />
          )}
          <div className="flex gap-8 mt-8">
            <div className="border-t border-t-gray-400 px-8 relative">
              <span>TAG</span>
              <span className="absolute -top-6 right-3 block text-base font-semibold">
                KRX0043
              </span>
            </div>
            <div className="border-t border-t-gray-400 px-3 relative">
              <span>State</span>
              <span className="absolute -top-6 right-5 block text-base font-semibold">
                PA
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-4 mt-6">
            <Button
              variant="theme-blue"
              className="h-9 text-xs shadow"
              onClick={() => setStep("selection")}
            >
              Click to continue
            </Button>
            <Button
              variant="theme-blue"
              className="h-9 text-xs shadow"
              onClick={backBtnAction}
            >
              Select vehicle manually
            </Button>
          </div>
        </>
      ) : (
        <>
          {heading && (
            <>
              <h3
                className={cn(
                  "text-lg md:text-xl lg:text-2xl text-theme-blue font-semibold text-center",
                  headingClass
                )}
              >
                {heading}
              </h3>

              <TagForm action={successAction} />
              <Button
                variant="theme-blue"
                className="h-9 text-xs shadow"
                onClick={backBtnAction}
              >
                Select vehicle manually
              </Button>
            </>
          )}
        </>
      )}
    </div>
  );
}
