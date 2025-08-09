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
import { MechanicServiceArea } from "@/prisma/client";
import { Pagination } from "@/components/pagination";
import MechanicServiceAreaDialog from "@/components/website/mechanic-service-area-dialog";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { ActionResponse } from "@/types";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { upsertMechanicServiceArea } from "@/lib/actions/mechanic";

interface DataTableProps<TData, TValue> {
  data: TData[];
  mechanicServiceAreas: MechanicServiceArea[];
  mechanicId: string;
}

export function DataTable<TData, TValue>({
  data,
  mechanicServiceAreas,
  mechanicId,
}: DataTableProps<TData, TValue>) {
  const columns: ColumnDef<MechanicServiceArea>[] = [
    {
      accessorKey: "zipCode",
      header: "Zip Code",
    },

    {
      id: "delete",
      header: "Action",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <Switch
            checked={
              mechanicServiceAreas.find(
                (item) => item.serviceAreaId === row.original.id
              )
                ? true
                : false
            }
            onCheckedChange={(value) =>
              handleServiceAreaChange(value, row.original.id)
            }
          />
        </div>
      ),
    },
  ];
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [openDialoge, setOpenDialoge] = useState(false);
  const [serviceArea, setServiceArea] = useState<MechanicServiceArea | null>(
    null
  );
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

  const handleServiceAreaChange = async (value: boolean, id: string) => {
    setLoading(true);
    const type = value ? "add" : "delete";
    const response: ActionResponse = await upsertMechanicServiceArea(
      mechanicId,
      id,
      type
    );

    if (response.success) {
      toast.success("Service area has been updated successfully.");
    } else {
      toast.error(response.message);
    }

    setLoading(false);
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
        <MechanicServiceAreaDialog
          open={openDialoge}
          onClose={() => {
            setOpenDialoge(false);
          }}
          mechanicId={mechanicId}
          // serviceArea={serviceArea}
        />
      )}
    </div>
  );
}
