import React from "react";

export default function SingleLine({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  let textColor = "";
  if (value.toLowerCase().includes("yes")) {
    textColor = "text-green-500";
  } else if (value.toLowerCase().includes("no")) {
    textColor = "text-red-500";
  }

  return (
    <div className="flex flex-wrap gap-2 w-full">
      <span className="text-xs md:text-sm font-medium block capitalize">
        {title}:{" "}
      </span>
      <span className={`block text-xs md:text-sm ${textColor}`}>{value}</span>
    </div>
  );
}
