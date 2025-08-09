"use client";

import { Prisma } from "@/prisma/client";
import { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";

import Link from "next/link";

export type EstimateRequests = Prisma.EstimateRequestGetPayload<{
  include: {
    service: true;
  };
}>;

export const columns: ColumnDef<EstimateRequests>[] = [
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => {
      const formatted = row.original.service.type.replaceAll("-", " ");
      return <span className="capitalize">{formatted}</span>;
    },
  },
  {
    accessorKey: "service",
    header: "Service",
    cell: ({ row }) => {
      return <span className="capitalize">{row.original.service.name}</span>;
    },
  },
  {
    accessorKey: "zip",
    header: "Zip Code",
  },
  // {
  //   accessorKey: "urgency",
  //   header: "Urgency",
  //   cell: ({ row }) => {
  //     const urgency: boolean = row.getValue("urgency");
  //     return <span className="capitalize">{urgency ? "Yes" : "No"}</span>;
  //   },
  // },
  {
    accessorKey: "createdAt",
    header: "Request At",
    cell: ({ row }) => {
      const time: Date = row.getValue("createdAt");
      return new Date(time).toLocaleString("en-US", {
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      return <span>{row.original.status.replaceAll("-", " ")}</span>;
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      return (
        <Link
          href={`/user/estimate-requests/${row.original.id}`}
          title="View details"
        >
          <Eye width={18} />
        </Link>
      );
    },
  },
];
