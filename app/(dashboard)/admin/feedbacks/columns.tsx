"use client";

import { ContactMessage } from "@/prisma/client";
import { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";

import Link from "next/link";

export const columns: ColumnDef<ContactMessage>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "email",
    header: "Email Address",
  },
  {
    accessorKey: "subject",
    header: "Subject",
  },
  {
    accessorKey: "createdAt",
    header: "Datetime",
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
          href={`/admin/contact-us-queries/${request.id}`}
          title="View details"
        >
          <Eye width={18} />
        </Link>
      );
    },
  },
];
