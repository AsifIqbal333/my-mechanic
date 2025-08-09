"use client";

import {
  Form,
  FormControl,
  FormField,
  FormLabel,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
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
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { toast } from "sonner";
import { Setting } from "@/prisma/client";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserVehicles } from "@/types";

interface PageProps {
  open: boolean;
  onClose: () => void;
  onSelect: (id: string) => void;
  vehicles: UserVehicles[];
}

export default function ChooseVehicleDialog({
  open,
  onClose,
  onSelect,
  vehicles,
}: PageProps) {
  const [vehicleId, setVehicleId] = useState("");

  // 2. Define a submit handler.
  async function onSubmit() {
    if (vehicleId) {
      onSelect(vehicleId);
    } else {
      toast.error("Please select a vehicle");
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="gap-3">
        <DialogHeader>
          <DialogTitle className="text-center mb-3">Choose Vehcile</DialogTitle>
          <DialogDescription className="hidden">
            Select a vehicle from your garage
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Select onValueChange={(value) => setVehicleId(value)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a vehicle from your garage" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Garage</SelectLabel>
                {vehicles.map((vehicle: UserVehicles) => (
                  <SelectItem key={vehicle.id} value={vehicle.id}>
                    {vehicle.make} - {vehicle.model} - {vehicle.year}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <div className="flex flex-wrap items-center gap-5 justify-center !mt-8">
            <Button
              type="button"
              variant="white"
              className="h-9 px-12 text-black bg-white shadow-md"
              onClick={onClose}
            >
              Choose Manual
            </Button>
            <Button
              type="submit"
              variant="theme-blue"
              className="h-9 px-12"
              onClick={onSubmit}
            >
              Select Vehicle
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
