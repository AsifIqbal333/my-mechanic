"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";

import Link from "next/link";

export type UploadEstimate = {
  id: string;
  email: string | null;
  zip: string | null;
  createdAt: Date;
};

export const columns: ColumnDef<UploadEstimate>[] = [
  {
    accessorKey: "email",
    header: "Email Address",
  },
  {
    accessorKey: "zip",
    header: "Zip Code",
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
          href={`/estimator/estimates-uploaded/${request.id}`}
          title="View details"
        >
          <Eye width={18} />
        </Link>
      );
    },
  },
];
