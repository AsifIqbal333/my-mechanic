"use client";

import { ChevronRight } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

export default function NextButton({
  onClick,
  className,
  disabled = false,
}: {
  onClick: () => void;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <Button
      variant="white"
      size="sm"
      className={cn(
        "h-8 flex items-center gap-0.5 md:gap-2 text-theme-blue bg-white shadow-md disabled:opacity-50",
        className
      )}
      onClick={onClick}
      disabled={disabled}
    >
      <span>Next </span>
      <ChevronRight width={18} />
    </Button>
  );
}
