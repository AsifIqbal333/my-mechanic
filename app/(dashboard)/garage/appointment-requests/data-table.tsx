"use client";

import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
  getPaginationRowModel,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useState } from "react";
import { Pagination } from "@/components/pagination";
import { Eye } from "lucide-react";
import { useRouter } from "next/navigation";
import { Appointment } from "@/prisma/client";
import { viewedAppointmentRequest } from "@/lib/actions/garage";
import { cn } from "@/lib/utils";

interface DataTableProps<TData, TValue> {
  data: TData[];
}

export function DataTable<TData, TValue>({
  data,
}: DataTableProps<TData, TValue>) {
  const columns: ColumnDef<Appointment>[] = [
    {
      accessorKey: "createdAt",
      header: "Request At",
      cell: ({ row }) => {
        return row.original.createdAt.toLocaleString("en-US", {
          year: "numeric",
          month: "numeric",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
      },
    },
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      accessorKey: "phoneNumber",
      header: "Phone Number",
    },
    {
      accessorKey: "vehicle",
      header: "Vehicle",
      cell: ({ row }) => {
        return (
          <span className="">
            {row.original.vehicleBrand} - {row.original.vehicleYear} -{" "}
            {row.original.vehicleModel}
          </span>
        );
      },
    },
    // {
    //   accessorKey: "status",
    //   header: "Status",
    //   cell: ({ row }) => {
    //     return (
    //       <span className="capitalize">
    //         {row.original.status.replaceAll("-", " ")}
    //       </span>
    //     );
    //   },
    // },
    {
      id: "actions",
      cell: ({ row }) => {
        return (
          <Eye
            width={18}
            className="cursor-pointer"
            onClick={() =>
              handleViewRequest(row.original.id, row.original.viewed)
            }
          />
        );
      },
    },
  ];
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const router = useRouter();

  const table = useReactTable({
    // @ts-ignore
    data,
    // @ts-ignore
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      columnFilters,
    },
  });

  const handleViewRequest = async (id: string, viewed: boolean) => {
    // Check if the appointment request has not been viewed yet
    if (!viewed) {
      viewedAppointmentRequest(id);
    }

    // Redirect to the view page
    router.push(`/garage/appointment-requests/${id}`);
  };

  return (
    <div className="">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead
                      key={header.id}
                      className="font-semibold text-black"
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className={cn(
                    "cursor-pointer",
                    // @ts-ignore
                    !row.original.viewed ? "bg-muted/50" : ""
                  )}
                  onClick={() =>
                    handleViewRequest(
                      // @ts-ignore
                      row.original.id,
                      // @ts-ignore
                      row.original.viewed
                    )
                  }
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Pagination table={table} />
    </div>
  );
}
