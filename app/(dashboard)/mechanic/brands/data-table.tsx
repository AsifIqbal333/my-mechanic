"use client";

import { Make } from "@/prisma/client";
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
import { ActionResponse, MechanicMakesWithBrands } from "@/types";
import { upsertMechanicMake } from "@/lib/actions/mechanic";
import { toast } from "sonner";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";

export default function DataTable({
  data,
}: {
  data: MechanicMakesWithBrands[];
}) {
  const [loading, setLoading] = useRecoilState(loadingState);

  async function handleStatusChange(mechanicMakeId: string, type: boolean) {
    setLoading(true);

    const response: ActionResponse = await upsertMechanicMake(
      mechanicMakeId,
      type
    );

    if (response.success) {
      toast.success(`Brand ${type ? "Enabled" : "Disabled"}!`);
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
            <TableHead className="font-semibold text-black">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length > 0 ? (
            data.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.make.name}</TableCell>
                <TableCell>
                  <div className="relative w-8 h-8">
                    <Image
                      src={item.make.logo}
                      alt={item.make.name}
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
