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
import { ActionResponse } from "@/types";
import { deleteMake, upsertMake } from "@/lib/actions/admin";
import { toast } from "sonner";
import Link from "next/link";
import { CircleX, FilePenLine } from "lucide-react";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";

export default function DataTable({ data: makes }: { data: Make[] }) {
  const [loading, setLoading] = useRecoilState(loadingState);

  async function handleStatusChange(make: Make, active: boolean) {
    setLoading(true);
    await upsertMake({
      ...make,
      active,
    });

    toast.success("Status changed!");
    setLoading(false);
  }

  async function handleDeleteMake(make: Make) {
    // confirm from user
    if (
      window.confirm(
        `Are you sure you want to delete the brand "${make.name}"? This action cannot be undone.`
      )
    ) {
      const response: ActionResponse = await deleteMake(make.id);

      if (response.success) {
        toast.success(response.message);
      } else {
        toast.error(response.message);
      }
    }
  }

  return (
    <div className="rounded-md border mt-5">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="font-semibold text-black">Brand</TableHead>
            <TableHead className="font-semibold text-black">Logo</TableHead>
            <TableHead className="font-semibold text-black">Status</TableHead>
            <TableHead className="font-semibold text-black">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {makes.length > 0 ? (
            makes.map((make) => (
              <TableRow key={make.id}>
                <TableCell className="font-medium">{make.name}</TableCell>
                <TableCell>
                  <div className="relative w-8 h-8">
                    <Image
                      src={make.logo}
                      alt={make.name}
                      priority={true}
                      fill={true}
                      className="rounded-full"
                    />
                  </div>
                </TableCell>
                <TableCell>
                  <Switch
                    checked={make.active}
                    onCheckedChange={(value) => handleStatusChange(make, value)}
                  />
                </TableCell>
                <TableCell className="flex items-center gap-3">
                  <Link
                    href={`/admin/makes/${make.id}/edit`}
                    title="Edit"
                    className="text-blue-400"
                  >
                    <FilePenLine width={18} />
                  </Link>
                  {/* <CircleX
                    width={18}
                    className="text-red-400 cursor-pointer"
                    onClick={() => handleDeleteMake(make)}
                  /> */}
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
