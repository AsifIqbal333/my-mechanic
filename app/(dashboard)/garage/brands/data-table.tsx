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
import { ActionResponse, GarageMakeRelation } from "@/types";
import { upsertMechanicMake } from "@/lib/actions/mechanic";
import { toast } from "sonner";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { upsertGarageMake } from "@/lib/actions/garage";

export default function DataTable({
  data,
  garageMakesIds,
}: {
  data: Make[];
  garageMakesIds: string[];
}) {
  const [loading, setLoading] = useRecoilState(loadingState);

  async function handleStatusChange(makeId: string, type: boolean) {
    setLoading(true);

    const response: ActionResponse = await upsertGarageMake(makeId, type);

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
                    checked={garageMakesIds.includes(item.id)}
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
