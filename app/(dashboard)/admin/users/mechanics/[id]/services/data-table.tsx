"use client";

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
import { ActionResponse } from "@/types";
import { upsertMechanicService } from "@/lib/actions/admin";
import { toast } from "sonner";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { useEffect, useState } from "react";

interface MechanicMake {
  makeId: string;
}

export default function DataTable({
  services,
  brands,
  userId,
}: {
  services: Service[];
  brands: MechanicService[];
  userId: string;
}) {
  const [loading, setLoading] = useRecoilState(loadingState);
  const [serviceIds, setServiceIds] = useState<string[]>([]);

  useEffect(() => {
    setServiceIds(brands.map((item) => item.serviceId));
  }, [brands]);

  async function handleStatusChange(serviceId: string, type: "add" | "delete") {
    setLoading(true);
    const response: ActionResponse = await upsertMechanicService(
      userId,
      serviceId,
      type
    );

    if (response.success) {
      toast.success(`Service ${type === "add" ? "Enabled" : "Disabled"}`);
      if (type === "add") {
        setServiceIds([...serviceIds, serviceId]);
      } else {
        setServiceIds(serviceIds.filter((id) => id !== serviceId));
      }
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
            <TableHead className="font-semibold text-black">Brand</TableHead>
            <TableHead className="font-semibold text-black">Logo</TableHead>
            <TableHead className="font-semibold text-black">Enable</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {services.length > 0 ? (
            services.map((service) => (
              <TableRow key={service.id}>
                <TableCell className="font-medium">{service.name}</TableCell>
                <TableCell>
                  <div className="relative w-8 h-8">
                    <Image
                      src={service.logo}
                      alt={service.name}
                      priority={true}
                      fill={true}
                      className="rounded-full"
                    />
                  </div>
                </TableCell>
                <TableCell>
                  <Switch
                    checked={serviceIds.includes(service.id)}
                    onCheckedChange={(value: boolean) =>
                      handleStatusChange(service.id, value ? "add" : "delete")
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
