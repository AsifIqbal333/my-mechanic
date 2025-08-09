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
import { FormattedRentalCarRequest } from "@/types";
import RentalCarRequestDialog from "@/components/website/rental-car-request-dialog";
import InsuranceImageDialog from "@/components/website/insurance-image-dialog";

interface DataTableProps<TData, TValue> {
  data: TData[];
}

export function DataTable<TData, TValue>({
  data,
}: DataTableProps<TData, TValue>) {
  const columns: ColumnDef<FormattedRentalCarRequest>[] = [
    {
      accessorKey: "image",
      header: "Image",
      cell: ({ row }) => {
        return (
          <div className="relative w-12 h-12">
            <Image
              src={row.original.rentalCarImage!}
              alt={row.original.rentalCarTitle!}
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
      cell: ({ row }) => {
        return <span>{row.original.rentalCarTitle}</span>;
      },
    },
    {
      accessorKey: "user",
      header: "User",
      cell: ({ row }) => {
        return (
          <div className="flex flex-col gap-2">
            <span>{row.original.userName}</span>
            <span>{row.original.userEmail}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "insuranceImage",
      header: "Insurance",
      cell: ({ row }) => {
        return (
          <div
            className="relative w-12 h-12 cursor-pointer"
            onClick={() => {
              setInsuranceImage(row.original.insuranceImage!);
              setOpenImageDialoge(true);
            }}
          >
            <Image
              src={row.original.insuranceImage!}
              alt={row.original.rentalCarTitle!}
              // object-contain
              className="rounded-md"
              priority={true}
              fill={true}
            />
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        return <span className="capitalize">{row.original.status}</span>;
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
                  setRentalCarRequest(carRental);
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
  const [openImageDialoge, setOpenImageDialoge] = useState(false);
  const [insuranceImage, setInsuranceImage] = useState("");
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

  const [rentalCarRequest, setRentalCarRequest] =
    useState<FormattedRentalCarRequest | null>(null);

  return (
    <>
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
        <Input
          type="search"
          placeholder="Filter by user name"
          value={
            (table.getColumn("userName")?.getFilterValue() as string) ?? ""
          }
          onChange={(event) => {
            table.getColumn("userName")?.setFilterValue(event.target.value);
          }}
          className="max-w-sm"
        />
        <Input
          type="search"
          placeholder="Filter by email"
          value={
            (table.getColumn("userEmail")?.getFilterValue() as string) ?? ""
          }
          onChange={(event) => {
            table.getColumn("userEmail")?.setFilterValue(event.target.value);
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

      <RentalCarRequestDialog
        open={openDialoge}
        onClose={() => {
          setOpenDialoge(false);
          setRentalCarRequest(null);
        }}
        rentalCarRequest={rentalCarRequest as FormattedRentalCarRequest}
      />

      <InsuranceImageDialog
        open={openImageDialoge}
        onClose={() => {
          setOpenImageDialoge(false);
          setInsuranceImage("");
        }}
        imageSrc={insuranceImage}
      />
    </>
  );
}
