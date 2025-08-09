"use client";

import { Service } from "@/prisma/client";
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
import { deleteService, upsertService } from "@/lib/actions/admin";
import { toast } from "sonner";
import Link from "next/link";
import { CircleHelp, CircleX, FilePenLine, History } from "lucide-react";

export default function DataTable({ data: services }: { data: Service[] }) {
  async function handleStatusChange(service: Service, active: boolean) {
    const response: ActionResponse = await upsertService({
      id: service.id,
      name: service.name,
      logo: service.logo,
      type: service.type,
      active,
    });

    if (response.success) {
      toast.success(response.message);
    } else {
      toast.error(response.message);
    }
  }

  async function handleDeleteService(service: Service) {
    // confirm from user
    if (
      window.confirm(
        `Are you sure you want to delete the service "${service.name}"? This action cannot be undone.`
      )
    ) {
      const response: ActionResponse = await deleteService(service.id);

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
            <TableHead className="font-semibold text-black">Type</TableHead>
            <TableHead className="font-semibold text-black">Name</TableHead>
            <TableHead className="font-semibold text-black text-center">
              Order
            </TableHead>
            <TableHead className="font-semibold text-black text-center">
              Questions
            </TableHead>
            <TableHead className="font-semibold text-black">Logo</TableHead>
            <TableHead className="font-semibold text-black">Status</TableHead>
            <TableHead className="font-semibold text-black">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {services.length > 0 ? (
            services.map((service) => (
              <TableRow key={service.id}>
                <TableCell className="font-medium capitalize">
                  {/* {getServiceName(service.type)} */}
                  {service.type.replaceAll("-", " ")}
                </TableCell>
                <TableCell className="font-medium">{service.name}</TableCell>
                <TableCell className="font-medium text-center">
                  {service.order}
                </TableCell>
                <TableCell className="font-medium text-center">
                  {/* @ts-ignore */}
                  {service._count.questions}
                </TableCell>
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
                    checked={service.active}
                    onCheckedChange={(value) =>
                      handleStatusChange(service, value)
                    }
                  />
                </TableCell>
                <TableCell className="flex items-center gap-5">
                  <Link
                    href={`/admin/services/${service.id}/edit`}
                    title="Edit"
                    className="text-blue-400"
                  >
                    <FilePenLine width={18} />
                  </Link>

                  <Link
                    href={`/admin/services/${service.id}/questions`}
                    title="Questions"
                    className="text-blue-400"
                  >
                    <CircleHelp width={18} />
                  </Link>
                  <Link
                    href={`/admin/services/${service.id}/labour-time`}
                    title="Labour Time"
                    className="text-blue-400"
                  >
                    <History width={18} />
                  </Link>
                  {/* <CircleX
                    width={18}
                    className="text-red-400 cursor-pointer"
                    onClick={() => handleDeleteService(service)}
                  /> */}
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={6} className="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
