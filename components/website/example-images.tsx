import { cn } from "@/lib/utils";
import Image from "next/image";
import React from "react";

export default function ExampleImages({
  images,
  heading,
  className,
  baseClassName,
}: {
  images: string[];
  heading?: string;
  className?: string;
  baseClassName?: string;
}) {
  return (
    <div className={cn("mt-3", baseClassName)}>
      {heading && (
        <h3
          className={cn(
            "text-lg md:text-2xl text-theme-blue font-semibold text-center mb-3",
            className
          )}
        >
          {heading}
        </h3>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3">
        {images.map((item: string) => (
          <div key={item} className="relative w-60 sm:w-72 h-44">
            <Image
              // src={`/images/services/${item}`}
              src={item}
              alt="Default Image"
              priority={true}
              fill={true}
              className="rounded-md"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
