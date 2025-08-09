"use client";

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
import { ActionResponse } from "@/types";
import { toast } from "sonner";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { Service } from "@/prisma/client";
import { upsertGarageService } from "@/lib/actions/garage";

export function DataTable({
  services,
  garageServicesIds,
}: {
  services: Service[];
  garageServicesIds: string[];
}) {
  const [loading, setLoading] = useRecoilState(loadingState);

  async function handleStatusChange(serviceId: string, type: boolean) {
    setLoading(true);

    const response: ActionResponse = await upsertGarageService(serviceId, type);

    if (response.success) {
      toast.success(`Service ${type ? "Enabled" : "Disabled"}!`);
    } else {
      toast.error(response.message);
    }
    setLoading(false);
  }

  return (
    <div className="rounded-md border mt-5">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="font-semibold text-black">Service</TableHead>
            <TableHead className="font-semibold text-black">Logo</TableHead>
            <TableHead className="font-semibold text-black">Enable</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {services.length > 0 ? (
            services.map((item: Service) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.name}</TableCell>
                <TableCell>
                  <div className="relative w-8 h-8">
                    <Image
                      src={item.logo}
                      alt={item.name}
                      priority={true}
                      fill={true}
                      className="rounded-full"
                    />
                  </div>
                </TableCell>
                <TableCell>
                  <Switch
                    checked={garageServicesIds.includes(item.id)}
                    onCheckedChange={(value: boolean) =>
                      handleStatusChange(item.id, value)
                    }
                  />
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={3} className="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
