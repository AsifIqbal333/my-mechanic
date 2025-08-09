import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { toast } from "sonner";
import { MechanicService, Service } from "@/prisma/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import Image from "next/image";
import { Button } from "../ui/button";
import { upsertMechanicService } from "@/lib/actions/mechanic";
import { Dispatch, SetStateAction } from "react";
import { ActionResponse } from "@/types";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";

interface PageProps {
  open: boolean;
  onClose: () => void;
  mechanicId: string;
  transportIds: string[];
  services: Service[];
  // selectedServices: MechanicService[];
  selectedServices: string[];
  // setSelectedServices: Dispatch<
  //   SetStateAction<
  //     | []
  //     | {
  //         id: string;
  //         userId: string;
  //         transportId: string;
  //         serviceId: string;
  //         createdAt: Date;
  //         updatedAt: Date;
  //       }[]
  //   >
  // >;
  setSelectedServices: Dispatch<SetStateAction<string[] | []>>;
}

export default function SelectServiceDialog({
  open,
  onClose,
  mechanicId,
  transportIds,
  services,
  selectedServices,
  setSelectedServices,
}: PageProps) {
  const [loading, setLoading] = useRecoilState(loadingState);

  async function handleStatusChange(serviceId: string, active: boolean) {
    setLoading(true);
    const type = active ? "add" : "delete";
    const response: ActionResponse = await upsertMechanicService(
      serviceId,
      active
    );
    if (type === "add") {
      const serviceIds = response.response as string[];
      setSelectedServices((prev) => [...prev, serviceIds[0]]);
    } else {
      setSelectedServices((prev) => prev.filter((s) => s !== serviceId));
    }

    toast.success(`Service ${active ? "Enabled" : "Disabled"} Successfully!`);
    setLoading(false);
  }

  return (
    <Dialog open={open}>
      <DialogContent className="max-h-[90%] overflow-y-scroll max-w-2xl gap-3">
        <DialogTitle>
          <p className="text-center text-xl !mb-3">{"Select Services Offer"}</p>
        </DialogTitle>
        <div className="rounded-md border mt-5">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="font-semibold text-black">Name</TableHead>
                {/* <TableHead className="font-semibold text-black text-center">
                  Questions
                </TableHead> */}
                {/* <TableHead className="font-semibold text-black">Logo</TableHead> */}
                <TableHead className="font-semibold text-black">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.length > 0 ? (
                services.map((service) => (
                  <TableRow key={service.id}>
                    <TableCell className="font-medium">
                      {service.name}{" "}
                      {service.type === "on-site-service" &&
                        "(On-site Service)"}
                    </TableCell>
                    {/* <TableCell className="font-medium text-center">
                      {service._count.questions}
                    </TableCell> */}
                    {/* <TableCell>
                      <div className="relative w-8 h-8">
                        <Image
                          src={service.logo}
                          alt={service.name}
                          priority={true}
                          fill={true}
                          className="rounded-full"
                        />
                      </div>
                    </TableCell> */}
                    <TableCell>
                      <Switch
                        // checked={
                        //   selectedServices.find(
                        //     (item) => item.serviceId === service.id
                        //   )
                        //     ? true
                        //     : false
                        // }
                        checked={
                          selectedServices.includes(service.id) ? true : false
                        }
                        onCheckedChange={(value) =>
                          handleStatusChange(service.id, value)
                        }
                      />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={2} className="h-24 text-center">
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex flex-wrap items-center gap-5 justify-center !mt-5">
          <Button
            type="button"
            variant="white"
            className="h-9 px-16 text-black bg-white shadow-md"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
