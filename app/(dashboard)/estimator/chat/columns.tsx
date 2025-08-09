"use client";

import { Sender } from "@/types";
import { User } from "@/prisma/client";
import { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";

import Link from "next/link";

export const columns: ColumnDef<Sender>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "email",
    header: "Email Address",
  },
  {
    accessorKey: "unread",
    header: "Unread Message",
  },
  {
    id: "actions",
    cell: ({ row }) => {
      return (
        <Link href={`/estimator/chat/${row.original.id}`} title="View messages">
          <Eye width={18} />
        </Link>
      );
    },
  },
];
