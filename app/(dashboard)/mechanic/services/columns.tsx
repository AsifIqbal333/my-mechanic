"use client";

import { Vehicle, User } from "@/prisma/client";
import { ColumnDef } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";

export const columns: ColumnDef<Vehicle>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
  },
  {
    accessorKey: "make",
    header: "Make",
  },
  {
    accessorKey: "year",
    header: "Year",
  },
  {
    accessorKey: "model",
    header: "Model",
  },
  {
    accessorKey: "cylinders",
    header: "Cylinders",
  },
  {
    accessorKey: "drive",
    header: "Drive",
  },
  {
    accessorKey: "transmission",
    header: "Transmission",
  },
];
