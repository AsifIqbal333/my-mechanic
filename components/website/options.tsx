"use client";

import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { Option } from "@/types";

interface PageProps {
  className?: string;
  heading?: string;
  helpText?: string;
  options: Option[];
  defaultValue: string;
  onClick: (value: any) => void;
  backBtnText?: string;
  backBtnAction?: () => void;
}

export default function Options({
  className,
  heading,
  helpText,
  options,
  defaultValue,
  onClick,
  backBtnText,
  backBtnAction,
}: PageProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 shadow p-3 rounded-md mt-5 pb-6",
        className
      )}
    >
      {heading && (
        <h3 className="text-lg md:text-xl lg:text-2xl text-theme-blue font-semibold text-center">
          {heading}
        </h3>
      )}

      {helpText && (
        <p className="text-theme-black text-sm font-semibold text-center">
          {helpText}
        </p>
      )}

      <div className="flex flex-col gap-5 mt-4">
        {options.map((option: Option) => (
          <Button
            key={option.key}
            variant={option.key === defaultValue ? "theme-blue" : "white"}
            className="h-9 px-16 shadow"
            onClick={() => onClick(option.key)}
          >
            {option.value}
          </Button>
        ))}
      </div>

      {backBtnText && (
        <Button
          variant="theme-blue"
          className="h-7 mt-5 text-xs"
          onClick={backBtnAction}
        >
          {backBtnText}
        </Button>
      )}
    </div>
  );
}
