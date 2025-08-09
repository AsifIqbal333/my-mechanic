import React from "react";

export default function Lists({
  title,
  items,
}: {
  title: string;
  items: string[];
}) {
  return (
    <div className="flex flex-col gap-2 w-full md:w-half">
      <span className="text-xs md:text-sm font-medium block w-full">
        {title}:{" "}
      </span>
      <ul className="marker:text-theme-blue list-disc ps-5 space-y-2 text-sm text-gray-600 dark:text-neutral-400">
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
