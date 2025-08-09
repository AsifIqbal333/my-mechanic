"use client";

import { ShadeSize } from "@/prisma/client";
import { ColumnDef } from "@tanstack/react-table";

export const columns: ColumnDef<ShadeSize>[] = [
  // {
  //   accessorKey: "make",
  //   header: "Make",
  // },
  // {
  //   accessorKey: "year",
  //   header: "Year",
  // },
  // {
  //   accessorKey: "model",
  //   header: "Model",
  // },
  {
    accessorKey: "vehicle",
    header: "Vehicle",
    cell: ({ row }) => {
      return (
        <span>
          {row.original.make} - {row.original.year} - {row.original.model}
        </span>
      );
    },
  },
  {
    accessorKey: "cSeriesSize",
    header: "C-Series",
    cell: ({ row }) => {
      return (
        <span>
          {row.original.cSeriesSize} - ${row.original.cSeriesPrice ?? 0}
        </span>
      );
    },
  },
  {
    accessorKey: "dSeriesSize",
    header: "D-Series",
    cell: ({ row }) => {
      return (
        <span>
          {row.original.dSeriesSize} - ${row.original.dSeriesPrice ?? 0}
        </span>
      );
    },
  },
  // {
  //   accessorKey: "dSeriesPrice",
  //   header: "D-Series Price",
  //   cell: ({ row }) => {
  //     return <span>${row.original.dSeriesPrice ?? 0}</span>;
  //   },
  // },
  {
    accessorKey: "size",
    header: "Economy",
    cell: ({ row }) => {
      return (
        <span>
          {row.original.size} - ${row.original.sizePrice ?? 0}
        </span>
      );
    },
  },
  // {
  //   accessorKey: "sizePrice",
  //   header: "Size Price",
  //   cell: ({ row }) => {
  //     return <span>${row.original.sizePrice ?? 0}</span>;
  //   },
  // },
];
