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
import { FilePenLine } from "lucide-react";
import LabourTimeDialog from "@/components/website/labour-time-dialog";
import { LaborTime } from "@/prisma/client";

interface DataTableProps<TData, TValue> {
  data: TData[];
}

export function DataTable<TData, TValue>({
  data,
}: DataTableProps<TData, TValue>) {
  const columns: ColumnDef<TData>[] = [
    {
      accessorKey: "generationCode",
      header: "Generation Code",
    },
    {
      accessorKey: "minHrs",
      header: "Min Hours",
    },
    {
      accessorKey: "maxHrs",
      header: "Max Hours",
      cell: ({ row }) => {
        return (
          <>
            {/* @ts-ignore */}
            {row.original.maxHrs !== "0" ? row.original.maxHrs : "-"}
          </>
        );
      },
    },
    {
      accessorKey: "action",
      header: "Action",
      cell: ({ row }) => {
        return (
          <span
            title="Update Labour Time"
            className="text-blue-400 cursor-pointer flex justify-center"
          >
            <FilePenLine
              width={18}
              // @ts-ignore
              onClick={() => handleOpenDialog(row.original.id)}
            />
          </span>
        );
      },
    },
  ];

  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [pagination, setPagination] = useState({
    pageIndex: 0, //initial page index
    pageSize: 50, //default page size
  });

  const table = useReactTable({
    data,
    // @ts-ignore
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onPaginationChange: setPagination,
    state: {
      columnFilters,
      pagination,
    },
  });

  const [openDialog, setOpenDialog] = useState(false);
  const [labourTime, setLabourTime] = useState<LaborTime | null>(null);

  const handleOpenDialog = (id: string) => {
    setOpenDialog(true);
    // @ts-ignore
    setLabourTime(data.find((item) => item.id === id));
  };

  return (
    <div className="">
      <div className="flex items-center flex-wrap py-4 gap-3">
        <Input
          type="search"
          placeholder="Filter by generation code..."
          value={
            (table.getColumn("generationCode")?.getFilterValue() as string) ??
            ""
          }
          onChange={(event) => {
            table
              .getColumn("generationCode")
              ?.setFilterValue(event.target.value);
          }}
          className="max-w-full"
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
                      className="font-semibold text-black text-center"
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
                    <TableCell key={cell.id} className="text-center">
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

      {openDialog && (
        <LabourTimeDialog
          open={openDialog}
          onClose={() => {
            setOpenDialog(false);
            setLabourTime(null);
          }}
          serviceId={labourTime?.serviceId!}
          labourTime={labourTime}
        />
      )}
    </div>
  );
}
