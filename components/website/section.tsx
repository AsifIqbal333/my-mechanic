import { cn } from "@/lib/utils";

export default function Section({
  className,
  children,
}: Readonly<{
  className?: string;
  children: React.ReactNode;
}>) {
  return (
    <section className={cn("mx-auto max-w-7xl px-3 lg:px-0 mb-10", className)}>
      {children}
    </section>
  );
}
