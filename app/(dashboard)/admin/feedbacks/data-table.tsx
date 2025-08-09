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
import { viewedFeedback } from "@/lib/actions/admin";
import { Eye } from "lucide-react";
import { useRouter } from "next/navigation";

interface DataTableProps<TData, TValue> {
  data: TData[];
}
interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  createdAt: Date;
  isRead: boolean;
}

export function DataTable<TData, TValue>({
  data,
}: DataTableProps<TData, TValue>) {
  const columns: ColumnDef<ContactMessage>[] = [
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      accessorKey: "phone",
      header: "Phone Number",
    },
    {
      accessorKey: "email",
      header: "Email Address",
    },
    // {
    //   accessorKey: "subject",
    //   header: "Subject",
    // },
    {
      accessorKey: "createdAt",
      header: "Datetime",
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
    // {
    //   id: "actions",
    //   cell: ({ row }) => {
    //     const request = row.original;

    //     return (
    //       <Eye
    //         width={18}
    //         className="cursor-pointer"
    //         onClick={() =>
    //           handleViewMessage(row.original.id, row.original.isRead)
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

  const handleViewMessage = async (id: string, viewed: boolean) => {
    // Check if feedback is not read
    if (!viewed) {
      await viewedFeedback(id);
    }

    // Redirect to the view page
    router.push(`/admin/feedbacks/${id}`);
  };

  return (
    <div className="">
      <div className="flex items-center flex-wrap py-4 gap-3">
        <Input
          type="search"
          placeholder="Filter by name"
          value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
          onChange={(event) => {
            table.getColumn("name")?.setFilterValue(event.target.value);
          }}
          className="max-w-sm"
        />
        <Input
          type="search"
          placeholder="Filter by email"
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
                  className={`${
                    //   @ts-ignore
                    !row.original.isRead && "bg-muted/50"
                  } cursor-pointer`}
                  onClick={() =>
                    //   @ts-ignore
                    handleViewMessage(row.original.id, row.original.isRead)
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

      <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
