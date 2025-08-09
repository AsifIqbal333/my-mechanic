"use client";

import { ShadeSize, WaitList } from "@/prisma/client";
import { ColumnDef } from "@tanstack/react-table";

export const columns: ColumnDef<WaitList>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    accessorKey: "phone",
    header: "Phone",
  },
  {
    accessorKey: "deviceType",
    header: "Device Type",
  },
];
