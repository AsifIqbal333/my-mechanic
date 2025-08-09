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
import { ActionResponse, MechanicServiceRelation } from "@/types";
import { upsertMechanicService } from "@/lib/actions/mechanic";
import { toast } from "sonner";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";

export function DataTable({
  services,
}: {
  services: MechanicServiceRelation[];
}) {
  const [loading, setLoading] = useRecoilState(loadingState);

  async function handleStatusChange(serviceId: string, type: boolean) {
    setLoading(true);

    const response: ActionResponse = await upsertMechanicService(
      serviceId,
      type
    );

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
            services.map((item: MechanicServiceRelation) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">
                  {item.service.name}
                </TableCell>
                <TableCell>
                  <div className="relative w-8 h-8">
                    <Image
                      src={item.service.logo}
                      alt={item.service.name}
                      priority={true}
                      fill={true}
                      className="rounded-full"
                    />
                  </div>
                </TableCell>
                <TableCell>
                  <Switch
                    checked={item.active}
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
