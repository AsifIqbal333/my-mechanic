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
import { Pencil, CirclePlus } from "lucide-react";
import MechanicDialog from "@/components/website/mechanic-dialog";
import { RentalCar } from "@/prisma/client";
import Image from "next/image";
import UpsertCarRentalDialog from "@/components/website/upsert-car-rental-dialog";

interface DataTableProps<TData, TValue> {
  data: TData[];
}

export function DataTable<TData, TValue>({
  data,
}: DataTableProps<TData, TValue>) {
  const columns: ColumnDef<RentalCar>[] = [
    {
      accessorKey: "image",
      header: "Image",
      cell: ({ row }) => {
        return (
          <div className="relative w-12 h-12">
            <Image
              src={row.original.image!}
              alt={row.original.title!}
              // className="object-contain"
              priority={true}
              fill={true}
            />
          </div>
        );
      },
    },
    {
      accessorKey: "title",
      header: "Title",
    },
    {
      accessorKey: "price",
      header: "Price",
      cell: ({ row }) => {
        return <span className="">${row.original.price}/day</span>;
      },
    },
    {
      accessorKey: "seats",
      header: "Seats",
    },
    {
      accessorKey: "class",
      header: "Class",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        return <span className="capitalize">{row.original.status}</span>;
      },
    },
    {
      accessorKey: "active",
      header: "Active",
      cell: ({ row }) => {
        return (
          <span
            className={row.original.active ? "text-theme-blue" : "text-red-500"}
          >
            {row.original.active ? "Yes" : "No"}
          </span>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const request = row.original;

        return (
          <div className="flex items-center gap-4">
            <span
              className="cursor-pointer"
              title="Edit Car"
              onClick={() => {
                // @ts-ignore
                const carRental = data.find((item) => item.id === request.id);
                if (carRental) {
                  // @ts-ignore
                  setRentalCar(carRental);
                  setOpenDialoge(true);
                }
              }}
            >
              <Pencil width={20} className="text-blue-500" />
            </span>
          </div>
        );
      },
    },
  ];
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [openDialoge, setOpenDialoge] = useState(false);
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

  const [rentalCar, setRentalCar] = useState<RentalCar | null>(null);

  return (
    <>
      <div className="flex flex-wrap gap-2 items-center justify-between mb-5">
        <h2 className="text-2xl text-theme-blue">Car Rentals</h2>
        <Button
          variant="theme-blue"
          size="sm"
          className="h-8 flex items-center gap-0.5 md:gap-2"
          onClick={() => setOpenDialoge(true)}
        >
          <CirclePlus width={18} />
          <span>Add New</span>
        </Button>
      </div>
      <div className="flex items-center flex-wrap gap-3 py-4">
        <Input
          type="search"
          placeholder="Filter by title"
          value={(table.getColumn("title")?.getFilterValue() as string) ?? ""}
          onChange={(event) => {
            table.getColumn("title")?.setFilterValue(event.target.value);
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
      {openDialoge && (
        <UpsertCarRentalDialog
          open={openDialoge}
          onClose={() => {
            setOpenDialoge(false);
            setRentalCar(null);
          }}
          carRental={rentalCar}
        />
      )}
    </>
  );
}
