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
import { CirclePlus, FilePenLine, Trash2 } from "lucide-react";
import { ServiceArea } from "@/prisma/client";
import { Pagination } from "@/components/pagination";
import ServiceAreaDialog from "@/components/website/service-area-dialog";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { ActionResponse } from "@/types";
import { deleteServiceArea } from "@/lib/actions/admin";
import { toast } from "sonner";
import { ServiceAreaWithCount } from "@/types";

interface DataTableProps<TData, TValue> {
  data: TData[];
  mechanicId: string;
}

export function DataTable<TData, TValue>({
  data,
  mechanicId,
}: DataTableProps<TData, TValue>) {
  const columns: ColumnDef<ServiceAreaWithCount>[] = [
    {
      accessorKey: "zipCode",
      header: "Zip Code",
    },
    {
      accessorKey: "mechanics",
      header: "Mechanics",
      cell: ({ row }) => (
        <span className="pl-5">{row.original._count.mechanicServiceAreas}</span>
      ),
    },

    {
      id: "delete",
      header: "Action",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <FilePenLine
            className="h-4 w-4 cursor-pointer text-blue-500"
            onClick={() => {
              setServiceArea(row.original);
              setOpenDialoge(true);
            }}
          />
          <Trash2
            className="h-4 w-4 cursor-pointer text-red-500"
            onClick={() => handleDeleteServiceArea(row.original.id)}
          />
        </div>
      ),
    },
  ];
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [openDialoge, setOpenDialoge] = useState(false);
  const [serviceArea, setServiceArea] = useState<ServiceArea | null>(null);
  const [loading, setLoading] = useRecoilState(loadingState);
  const [pagination, setPagination] = useState({
    pageIndex: 0, //initial page index
    pageSize: 20, //default page size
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

  const handleDeleteServiceArea = async (id: string) => {
    // confirm from user to delete service area
    if (window.confirm("Are you sure you want to delete service area?")) {
      setLoading(true);

      const response: ActionResponse = await deleteServiceArea(id);

      if (response.success) {
        toast.success("Service area has been deleted successfully.");
      } else {
        toast.error(response.message);
      }

      setLoading(false);
    }
  };

  return (
    <div className="">
      <div className="flex flex-col md:flex-row gap-3 md:gap-0 items-center justify-between py-4 w-full">
        <Input
          type="search"
          placeholder="Search..."
          value={(table.getColumn("zipCode")?.getFilterValue() as string) ?? ""}
          onChange={(event) => {
            table.getColumn("zipCode")?.setFilterValue(event.target.value);
          }}
          className="max-w-sm order-2 md:order-1"
        />
        <Button
          variant="theme-blue"
          size="sm"
          className="flex items-center gap-2 order-1 md:order-2"
          onClick={() => setOpenDialoge(true)}
        >
          <CirclePlus width={18} />
          <span>Add New</span>
        </Button>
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
        <ServiceAreaDialog
          open={openDialoge}
          onClose={() => {
            setOpenDialoge(false);
          }}
          mechanicId={mechanicId}
          serviceArea={serviceArea}
        />
      )}
    </div>
  );
}
