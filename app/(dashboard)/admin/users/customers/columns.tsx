"use client";

import { User } from "@/prisma/client";
import { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";

import Link from "next/link";

export const columns: ColumnDef<User>[] = [
  // {
  //   accessorKey: "role",
  //   header: "Role",
  //   cell: ({ row }) => {
  //     const type: string = row.getValue("role");
  //     return <span className="capitalize">{type}</span>;
  //   },
  // },
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "email",
    header: "Email Address",
  },
  {
    accessorKey: "phone",
    header: "Phone Number",
  },
  {
    accessorKey: "createdAt",
    header: "Registerd At",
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
  // {
  //   id: "actions",
  //   cell: ({ row }) => {
  //     const request = row.original;

  //     return (
  //       <Link
  //         href={`/mechanic/estimate-requests/${request.id}`}
  //         title="View details"
  //       >
  //         <Eye width={18} />
  //       </Link>
  //     );
  //   },
  // },
];
