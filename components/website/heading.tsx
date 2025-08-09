import { cn } from "@/lib/utils";

export default function Heading({
  title,
  className,
}: {
  title: string;
  className?: string;
}) {
  return (
    <h3
      className={cn(
        "text-xl sm:text-xl md:text-2xl lg:text-3xl font-semibold text-center",
        className
      )}
    >
      {title}
    </h3>
  );
}
