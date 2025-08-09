import { cn } from "@/lib/utils";

export default function HeadingContentCard({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("px-4 py-2 border-l border-l-gray-200", className)}>
      <p className="flex items-center gap-3 text-xs text-gray-500">
        {children}
      </p>
    </div>
  );
}
