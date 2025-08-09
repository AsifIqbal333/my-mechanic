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
import {
  createServiceLabourTime,
  updateServiceLabourTime,
} from "@/lib/actions/admin";
import { LaborTime, ServiceArea } from "@/prisma/client";

interface PageProps {
  open: boolean;
  onClose: () => void;
  serviceId: string;
  labourTime?: LaborTime | null;
}

export default function LabourTimeDialog({
  open,
  onClose,
  serviceId,
  labourTime,
}: PageProps) {
  const [minHrs, setMinHrs] = useState(labourTime ? labourTime.minHrs : 0);
  const [maxHrs, setMaxHrs] = useState(labourTime ? labourTime.maxHrs : 0);
  const [loading, setLoading] = useRecoilState(loadingState);

  // handle form submission
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (minHrs === 0) {
      toast.error("Please enter valid labour time in minutes");
      return;
    }

    setLoading(true);

    let response: ActionResponse | null = null;

    if (!labourTime) {
      response = await createServiceLabourTime({
        serviceId,
        minHrs: String(minHrs),
        maxHrs: String(maxHrs),
      });
    } else {
      response = await updateServiceLabourTime({
        id: labourTime.id,
        minHrs: String(minHrs),
        maxHrs: String(maxHrs),
      });
    }

    // console.log(response.response);

    if (response.success) {
      toast.success(response.message);
      setMinHrs(0);
      setMaxHrs(0);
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
            {labourTime ? "Update" : ""} Labour Time
          </p>
        </DialogTitle>
        <p className="text-sm text-blue-500 mb-2">
          For precise/accurate labor time, please enter only min time and set
          max time to 0.
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="w-full">
              <Label htmlFor="minHrs">Min Labour Time (In Hours)</Label>
              <Input
                id="minHrs"
                type="number"
                value={minHrs ?? 0}
                onChange={(e) => setMinHrs(e.target.value)}
              />
            </div>
            <div className="w-full">
              <Label htmlFor="maxHrs">Max Labour Time (In Hours)</Label>
              <Input
                id="maxHrs"
                type="number"
                value={maxHrs ?? 0}
                onChange={(e) => setMaxHrs(e.target.value)}
              />
            </div>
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
