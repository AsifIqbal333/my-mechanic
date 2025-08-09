import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import Link from "next/link";
import { Button } from "../ui/button";

interface PageProps {
  open: boolean;
  skipUrl?: string;
  sureUrl: string;
  onClose?: () => void;
}
export default function QualificationDialog({
  open,
  skipUrl,
  sureUrl,
  onClose,
}: PageProps) {
  return (
    <Dialog open={open}>
      <DialogContent>
        <DialogTitle>
          <p className="text-center text-xl">
            Would you like to view the mechanic’s qualifications?
          </p>
        </DialogTitle>

        <div className="flex flex-wrap items-center gap-5 justify-center">
          {skipUrl ? (
            <Link href={skipUrl}>
              <Button
                variant="white"
                className="h-9 px-16 text-black bg-white shadow-md"
              >
                Skip
              </Button>
            </Link>
          ) : (
            <Button
              variant="white"
              className="h-9 px-16 text-black bg-white shadow-md"
              onClick={onClose}
            >
              Skip
            </Button>
          )}

          <Link href={sureUrl}>
            <Button variant="theme-blue" className="h-9 px-16">
              Sure
            </Button>
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
