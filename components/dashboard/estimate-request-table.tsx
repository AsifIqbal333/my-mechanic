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
import { viewedEstimateRequest } from "@/lib/actions/common";
import { UserRole } from "@/types";
import { Input } from "../ui/input";

interface DataTableProps<TData, TValue> {
  role: UserRole;
  data: TData[];
}

interface EstimateRequests {
  id: string;
  mechanicId: string;
  mechanicEstimateId: string;
  type: string;
  service: string;
  zip: string;
  phone: string;
  viewed: boolean;
  status: string;
  createdAt: string;
}

export function EstimateRequestDataTable<TData, TValue>({
  role,
  data,
}: DataTableProps<TData, TValue>) {
  const columns: ColumnDef<EstimateRequests>[] = [
    // {
    //   accessorKey: "type",
    //   header: "Type",
    //   cell: ({ row }) => {
    //     const formatted = row.original.type;
    //     return (
    //       <span
    //         className="capitalize cursor-pointer"
    //         onClick={() =>
    //           handleViewEstimate(
    //             row.original.id,
    //             row.original.mechanicEstimateId,
    //             row.original.mechanicId,
    //             row.original.viewed
    //           )
    //         }
    //       >
    //         {formatted}
    //       </span>
    //     );
    //   },
    // },
    {
      accessorKey: "createdAt",
      header: "Request At",
      // cell: ({ row }) => {
      //   return (
      //     <span
      //       className="capitalize cursor-pointer"
      //       // onClick={() =>
      //       //   handleViewEstimate(
      //       //     row.original.id,
      //       //     row.original.mechanicEstimateId,
      //       //     row.original.mechanicId,
      //       //     row.original.viewed
      //       //   )
      //       // }
      //     >
      //       {row.original.createdAt}
      //     </span>
      //   );
      // },
    },
    {
      accessorKey: "service",
      header: "Service",
      // cell: ({ row }) => {
      //   return (
      //     <span
      //       className="capitalize cursor-pointer"
      //       // onClick={() =>
      //       //   handleViewEstimate(
      //       //     row.original.id,
      //       //     row.original.mechanicEstimateId,
      //       //     row.original.mechanicId,
      //       //     row.original.viewed
      //       //   )
      //       // }
      //     >
      //       {row.original.service}
      //     </span>
      //   );
      // },
    },
    {
      accessorKey: "zip",
      header: "Zip Code",
      // cell: ({ row }) => {
      //   return (
      //     <span
      //       className="cursor-pointer"
      //       // onClick={() =>
      //       //   handleViewEstimate(
      //       //     row.original.id,
      //       //     row.original.mechanicEstimateId,
      //       //     row.original.mechanicId,
      //       //     row.original.viewed
      //       //   )
      //       // }
      //     >
      //       {row.original.zip}
      //     </span>
      //   );
      // },
    },
    // {
    //   accessorKey: "phone",
    //   header: "Phone Number",
    // },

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
    // {
    //   id: "actions",
    //   cell: ({ row }) => {
    //     return (
    //       <Eye
    //         width={18}
    //         className="cursor-pointer"
    //         // onClick={() =>
    //         //   handleViewEstimate(
    //         //     row.original.id,
    //         //     row.original.mechanicEstimateId,
    //         //     row.original.mechanicId,
    //         //     row.original.viewed
    //         //   )
    //         // }
    //       />
    //     );
    //   },
    // },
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

  const handleViewEstimate = async (
    id: string,
    mechanicEstimateId: string,
    mechanicId: string,
    viewed: boolean
  ) => {
    // Check if the user is a mechanic and the estimate request has not been viewed yet
    if (!viewed && role === "mechanic") {
      await viewedEstimateRequest(mechanicEstimateId, mechanicId);
    }

    // Redirect to the view page
    router.push(`/${role}/estimate-requests/${id}`);
  };

  return (
    <div className="">
      <div className="flex items-center flex-wrap py-4 gap-3">
        {/* <Input
          type="search"
          placeholder="Filter results based on type"
          value={(table.getColumn("type")?.getFilterValue() as string) ?? ""}
          onChange={(event) => {
            table.getColumn("type")?.setFilterValue(event.target.value);
          }}
          className="max-w-sm"
        /> */}
        <Input
          type="search"
          placeholder="Filter results based on service"
          value={(table.getColumn("service")?.getFilterValue() as string) ?? ""}
          onChange={(event) => {
            table.getColumn("service")?.setFilterValue(event.target.value);
          }}
          className="max-w-sm"
        />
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
                      row.original.mechanicEstimateId,
                      // @ts-ignore
                      row.original.mechanicId,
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
