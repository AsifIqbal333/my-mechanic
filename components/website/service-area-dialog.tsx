import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { ActionResponse } from "@/types";
import { toast } from "sonner";
import { upsertServiceArea } from "@/lib/actions/admin";
import { ServiceArea } from "@/prisma/client";

interface PageProps {
  open: boolean;
  onClose: () => void;
  mechanicId: string;
  serviceArea: ServiceArea | null;
}

export default function ServiceAreaDialog({
  open,
  onClose,
  mechanicId,
  serviceArea,
}: PageProps) {
  const [zipcode, setZipcode] = useState(
    serviceArea ? serviceArea.zipCode : ""
  );
  const [loading, setLoading] = useRecoilState(loadingState);

  // handle form submission
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (zipcode === "") {
      toast.error("Zip code is required.");
      return;
    }

    setLoading(true);

    const response: ActionResponse = await upsertServiceArea(
      serviceArea ? serviceArea.id : "",
      zipcode
    );

    if (response.success) {
      toast.success(
        `Service area has been ${
          serviceArea ? "updated" : "created"
        } successfully.`
      );
      setZipcode("");
      onClose();
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  return (
    <Dialog open={open}>
      <DialogContent className="gap-3">
        <DialogTitle>
          <p className="text-center text-xl !mb-3">
            {serviceArea ? "Update" : "New"} Service Area
          </p>
        </DialogTitle>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="w-full">
            <Label htmlFor="zipcode">Zip Code</Label>
            <Input
              id="zipcode"
              type="text"
              value={zipcode}
              onChange={(e) => setZipcode(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-5 justify-center !mt-5">
            <Button
              type="button"
              variant="white"
              className="h-9 px-16 text-black bg-white shadow-md"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button type="submit" variant="theme-blue" className="h-9 px-16">
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
