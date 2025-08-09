"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";

import Link from "next/link";

export type Estimate = {
  id: string;
  type: string;
  category: string | null;
  zip: string;
  urgency: boolean;
  createdAt: Date;
};

export const columns: ColumnDef<Estimate>[] = [
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => {
      const type: string = row.getValue("type");
      const formatted = type.replace("-", " ");
      return <span className="capitalize">{formatted}</span>;
    },
  },
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ row }) => {
      const category: string = row.getValue("category");
      const formatted = category.replace("-", " ");

      return (
        <span className="capitalize">{formatted !== "" ? formatted : "-"}</span>
      );
    },
  },
  {
    accessorKey: "zip",
    header: "Zip Code",
  },
  {
    accessorKey: "urgency",
    header: "Urgency",
    cell: ({ row }) => {
      const urgency: boolean = row.getValue("urgency");
      return <span className="capitalize">{urgency ? "Yes" : "No"}</span>;
    },
  },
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
    id: "actions",
    cell: ({ row }) => {
      const request = row.original;

      return (
        <Link
          href={`/mechanic/estimate-requests/${request.id}`}
          title="View details"
        >
          <Eye width={18} />
        </Link>
      );
    },
  },
];
