import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import Image from "next/image";
import React from "react";

interface PageProps {
  className?: string;
  path: string | LucideIcon | undefined;
  alt: string;
  width?: number;
  height?: number;
  onClick?: any;
}
export default function CircleImage({
  className,
  path,
  alt,
  width = 14,
  height = 14,
  onClick,
}: PageProps) {
  return (
    <div className={cn("relative w-4 h-4", className)} onClick={onClick}>
      <Image
        src={`/images/icons/${path}.png`}
        alt={alt}
        // width={width}
        // height={height}
        // className="object-contain"
        priority={true}
        fill={true}
        className="object-contain"
      />
    </div>
  );
}
