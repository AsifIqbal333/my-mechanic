import Image from "next/image";
import React from "react";

export default function ShowImage({
  title,
  src,
  comment,
}: {
  title?: string;
  src: string;
  comment?: string;
}) {
  return (
    <div className="flex flex-col gap-2 w-full md:w-half">
      {title && (
        <span className="text-xs md:text-sm font-medium">{title}: </span>
      )}
      {src && (
        <Image
          src={src}
          width={500}
          height={500}
          alt="Image"
          className="rounded"
        />
      )}

      {comment && <span className="block w-full">{comment}: </span>}
    </div>
  );
}
