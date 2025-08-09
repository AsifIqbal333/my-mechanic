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
import { Pagination } from "../pagination";
import { Eye } from "lucide-react";
import { UserRole } from "@/types";
import { useRouter } from "next/navigation";
import { viewedUploadEstimate } from "@/lib/actions/common";

interface DataTableProps<TData, TValue> {
  role: UserRole;
  data: TData[];
}
export type UploadEstimate = {
  id: string;
  mechanicId: string;
  viewed: boolean;
  email: string | null;
  zip: string | null;
  createdAt: Date;
};

export function UploadEstimateDataTable<TData, TValue>({
  role,
  data,
}: DataTableProps<TData, TValue>) {
  const columns: ColumnDef<UploadEstimate>[] = [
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
      accessorKey: "email",
      header: "Email Address",
    },
    {
      accessorKey: "zip",
      header: "Zip Code",
    },

    // {
    //   id: "actions",
    //   cell: ({ row }) => {
    //     return (
    //       <Eye
    //         width={18}
    //         className="cursor-pointer"
    //         onClick={() =>
    //           handleViewEstimate(
    //             row.original.id,
    //             row.original.mechanicId,
    //             row.original.viewed
    //           )
    //         }
    //       />
    //     );
    //   },
    // },
  ];
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const router = useRouter();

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

  const handleViewEstimate = async (id: string, viewed: boolean) => {
    // Check if the user is a mechanic and the estimate request has not been viewed yet
    if (!viewed && role === "mechanic") {
      await viewedUploadEstimate(id);
    }

    // Redirect to the view page
    router.push(`/${role}/estimates-uploaded/${id}`);
  };

  return (
    <div className="">
      <div className="flex items-center flex-wrap py-4 gap-3">
        <Input
          type="search"
          placeholder="Filter results based on zipcode"
          value={(table.getColumn("zip")?.getFilterValue() as string) ?? ""}
          onChange={(event) => {
            table.getColumn("zip")?.setFilterValue(event.target.value);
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
                  className={`cursor-pointer ${
                    //   @ts-ignore
                    !row.original.viewed && role === "mechanic" && "bg-muted/50"
                  }`}
                  onClick={() =>
                    handleViewEstimate(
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
