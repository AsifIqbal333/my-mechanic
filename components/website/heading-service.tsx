import { cn } from "@/lib/utils";

export default function HeadlingService({
  title,
  className,
}: {
  title: string;
  className?: string;
}) {
  return (
    <h2
      className={cn(
        "text-lg md:text-xl lg:text-2xl font-semibold text-center text-theme-blue",
        className
      )}
    >
      {title}
    </h2>
  );
}
