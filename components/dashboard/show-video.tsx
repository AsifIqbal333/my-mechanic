import Image from "next/image";
import React from "react";

export default function ShowVideo({
  title,
  src,
}: {
  title?: string;
  src: string;
}) {
  return (
    <div className="flex flex-col gap-2 w-full md:w-half">
      {title && (
        <span className="text-xs md:text-sm font-medium">{title}: </span>
      )}

      {src && (
        <video
          src={src}
          className="w-full h-40 md:h-80 rounded-md object-cover"
          controls
        ></video>
      )}
    </div>
  );
}
