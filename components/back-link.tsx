import Link from "next/link";
import React from "react";
import { Button } from "./ui/button";
import { ChevronLeft } from "lucide-react";

export default function BackLink({ link }: { link: string }) {
  return (
    <Link href={link}>
      <Button
        variant="theme-blue"
        size="sm"
        className="h-8 flex items-center gap-0.5 md:gap-2"
      >
        <ChevronLeft width={18} />
        <span> Back</span>
      </Button>
    </Link>
  );
}
