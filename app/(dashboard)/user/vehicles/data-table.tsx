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
import { ActionResponse, UserVehicles } from "@/types";
import { deleteUserVehicle } from "@/lib/actions/common";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";

interface DataTableProps<TData, TValue> {
  data: TData[];
  userId: string;
}

export function DataTable<TData, TValue>({
  data,
  userId,
}: DataTableProps<TData, TValue>) {
  const columns: ColumnDef<UserVehicles>[] = [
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
    {
      accessorKey: "delete",
      header: "Action",
      cell: ({ row }) => {
        const request = row.original;

        return (
          <Trash2
            width={18}
            className="text-red-400 cursor-pointer"
            onClick={() => handleDeleteVehicle(row.original.id)}
          />
        );
      },
    },
  ];
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [loading, setLoading] = useRecoilState(loadingState);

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

  async function handleDeleteVehicle(id: string) {
    // confirm from user
    if (
      window.confirm(
        `Are you sure you want to delete the vehicle? This action cannot be undone.`
      )
    ) {
      setLoading(true);
      const response: ActionResponse = await deleteUserVehicle(id, userId);

      if (response.success) {
        toast.success("Vehicle deleted successfully!");
      } else {
        toast.error(response.message);
      }

      setLoading(false);
    }
  }

  return (
    <div className="">
      <div className="flex items-center flex-wrap py-4 gap-3">
        <Input
          type="search"
          placeholder="Filter by make"
          value={(table.getColumn("make")?.getFilterValue() as string) ?? ""}
          onChange={(event) => {
            table.getColumn("make")?.setFilterValue(event.target.value);
          }}
          className="max-w-sm"
        />
        <Input
          type="search"
          placeholder="Filter by year"
          value={(table.getColumn("year")?.getFilterValue() as string) ?? ""}
          onChange={(event) => {
            table.getColumn("year")?.setFilterValue(event.target.value);
          }}
          className="max-w-sm"
        />
        <Input
          type="search"
          placeholder="Filter by model"
          value={(table.getColumn("model")?.getFilterValue() as string) ?? ""}
          onChange={(event) => {
            table.getColumn("model")?.setFilterValue(event.target.value);
          }}
          className="max-w-sm"
        />
      </div>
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
