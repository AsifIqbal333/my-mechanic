"use client";

import { CustomUserEstimate } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";

import Link from "next/link";

export const columns: ColumnDef<CustomUserEstimate>[] = [
  {
    accessorKey: "createdAt",
    header: "Send At",
    cell: ({ row }) => {
      return new Date(row.original.createdAt).toLocaleString("en-US", {
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    },
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      return (
        <span
          className={`capitalize ${
            status === "accepted"
              ? "text-green-500"
              : status === "rejected"
              ? "text-red-500"
              : ""
          }`}
        >
          {status}
        </span>
      );
    },
  },
  {
    accessorKey: "price",
    header: "Price",
    cell: ({ row }) => {
      return <span>${row.original.price}</span>;
    },
  },

  {
    accessorKey: "user",
    header: "User",
    cell: ({ row }) => {
      return (
        <div className="flex flex-col gap-2">
          {row.original.email && <span>{row.original.email}</span>}
          {row.original.phone && <span>{row.original.phone}</span>}
        </div>
      );
    },
  },
];
