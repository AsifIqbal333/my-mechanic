"use client";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Image from "next/image";

interface PageProps {
  open: boolean;
  onClose: () => void;
  imageSrc: string;
}

export default function InsuranceImageDialog({
  open,
  onClose,
  imageSrc,
}: PageProps) {
  return (
    <Dialog open={open}>
      <DialogContent className="gap-3">
        <DialogTitle>
          <p className="text-center text-xl">Insurance Image</p>
        </DialogTitle>
        <div className="relative w-full h-60 mt-5">
          <Image
            src={imageSrc}
            alt="Insurance Image"
            className="object-contain"
            priority={true}
            fill={true}
          />
        </div>
        <div className="flex flex-wrap items-center gap-5 justify-center !mt-8">
          <Button
            type="button"
            variant="white"
            className="h-9 px-16 text-black bg-white shadow-md border-theme-blue hover:bg-theme-blue hover:text-white"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
