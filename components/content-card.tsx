import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function ContentCard({
  children,
  className,
  contentClassName,
  onClick,
}: Readonly<{
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  onClick?: any;
}>) {
  return (
    <Card className={cn("w-full shadow-lg", className)} onClick={onClick}>
      <CardContent className={cn("p-4", contentClassName)}>
        {children}
      </CardContent>
    </Card>
  );
}
