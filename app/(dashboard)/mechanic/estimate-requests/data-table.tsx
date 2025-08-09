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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Pagination } from "@/components/pagination";
import Link from "next/link";
import { Prisma } from "@/prisma/client";
import { Eye } from "lucide-react";

interface DataTableProps<TData, TValue> {
  data: TData[];
}
type EstimateRequests = Prisma.EstimateRequestGetPayload<{
  include: {
    service: true;
  };
}>;

export function DataTable<TData, TValue>({
  data,
}: DataTableProps<TData, TValue>) {
  const columns: ColumnDef<EstimateRequests>[] = [
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => {
        const formatted = row.original.service.type.replaceAll("-", " ");
        return <span className="capitalize">{formatted}</span>;
      },
    },
    {
      accessorKey: "service",
      header: "Service",
      cell: ({ row }) => {
        return <span className="capitalize">{row.original.service.name}</span>;
      },
    },
    {
      accessorKey: "zip",
      header: "Zip Code",
    },
    {
      accessorKey: "phone",
      header: "Phone Number",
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
        return (
          <Link
            href={`/mechanic/estimate-requests/${row.original.id}`}
            title="View details"
          >
            <Eye width={18} />
          </Link>
        );
      },
    },
  ];
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const table = useReactTable({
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

  const handleViewEstiamte = async (id: string) => {
    console.log(id);
  };

  return (
    <div className="">
      {/* <div className="flex items-center py-4 w-full">
        <Input
          placeholder="Filter results based on category"
          value={(table.getColumn("service")?.getFilterValue() as string) ?? ""}
          onChange={(event) => {
            table.getColumn("service")?.setFilterValue(event.target.value);
          }}
          className="max-w-sm"
        />
      </div> */}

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
