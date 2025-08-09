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
import { Car, CirclePlus, Cog, Settings, UserRoundPen } from "lucide-react";
import MechanicDialog from "@/components/website/mechanic-dialog";
import { UserMechanic } from "@/types";

interface DataTableProps<TData, TValue> {
  data: TData[];
}

export function DataTable<TData, TValue>({
  data,
}: DataTableProps<TData, TValue>) {
  const columns: ColumnDef<UserMechanic>[] = [
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      accessorKey: "username",
      header: "Username",
    },
    {
      accessorKey: "email",
      header: "Email Address",
    },
    {
      accessorKey: "phone",
      header: "Phone Number",
    },
    {
      accessorKey: "isMobileMechanic",
      header: "Mobile Mechanic",
      cell: ({ row }) => {
        return (
          <span className="pl-2 md:pl-3 xl:pl-10">
            {row.original.mechanic?.isMobileMechanic ? "Yes" : "No"}
          </span>
        );
      },
    },
    {
      accessorKey: "offerOnsiteService",
      header: "Offer Onsite Services",
      cell: ({ row }) => {
        return (
          <span className="pl-2 md:pl-3 xl:pl-10">
            {row.original.mechanic?.isOnsiteServices ? "Yes" : "No"}
          </span>
        );
      },
    },
    {
      accessorKey: "canHaveEstimator",
      header: "Have Estimator",
      cell: ({ row }) => {
        return (
          <span className="pl-2 md:pl-3 xl:pl-10">
            {row.original.mechanic?.isHaveEstimator ? "Yes" : "No"}
          </span>
        );
      },
    },
    {
      accessorKey: "makes",
      header: "Brands",
      cell: ({ row }) => {
        return (
          <span className="pl-2 md:pl-3 xl:pl-5">
            {/* @ts-ignore */}
            {row.original._count.mechanicmMakes}
          </span>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Registerd At",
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
        const request = row.original;

        return (
          <div className="flex items-center gap-4">
            <span
              className="cursor-pointer"
              title="Edit Mechanic"
              onClick={() => {
                // @ts-ignore
                const user = data.find((user) => user.id === request.id);
                if (user) {
                  // @ts-ignore
                  setMechanic(user);
                  setOpenDialoge(true);
                }
              }}
            >
              <UserRoundPen width={20} className="text-blue-500" />
            </span>
            <Link
              href={`/admin/users/mechanics/${request.id}/brands`}
              title="Makes/Brands"
            >
              <Car width={20} />
            </Link>
            <Link
              href={`/admin/users/mechanics/${request.id}/services`}
              title="Services"
            >
              <Cog width={20} />
            </Link>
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

  const [mechanic, setMechanic] = useState<UserMechanic | null>(null);

  return (
    <>
      <div className="flex flex-wrap gap-2 items-center justify-between mb-5">
        <h2 className="text-2xl text-theme-blue">Registered Mechanics</h2>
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
          placeholder="Filter users by name"
          value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
          onChange={(event) => {
            table.getColumn("name")?.setFilterValue(event.target.value);
          }}
          className="max-w-sm"
        />
        <Input
          type="search"
          placeholder="Filter users by email"
          value={(table.getColumn("email")?.getFilterValue() as string) ?? ""}
          onChange={(event) => {
            table.getColumn("email")?.setFilterValue(event.target.value);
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
        <MechanicDialog
          open={openDialoge}
          onClose={() => {
            setOpenDialoge(false);
            setMechanic(null);
          }}
          user={mechanic}
        />
      )}
    </>
  );
}
