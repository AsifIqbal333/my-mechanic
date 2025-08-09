"use client";

import { Vehicle } from "@/prisma/client";
import { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";

import Link from "next/link";

export const columns: ColumnDef<Vehicle>[] = [
  {
    accessorKey: "vehicle",
    header: "Vehicle",
    cell: ({ row }) => {
      return (
        <span>
          {row.original.make} - {row.original.model} - {row.original.year}
        </span>
      );
    },
  },
  {
    accessorKey: "cylinders",
    header: "Engine",
  },
  {
    accessorKey: "drive",
    header: "Drivetrain",
  },
  {
    accessorKey: "transmission",
    header: "Transmission",
  },
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ row }) => {
      return <span className="capitalize">{row.original.category}</span>;
    },
  },
  {
    accessorKey: "generationCode",
    header: "Generation Code",
  },
];
