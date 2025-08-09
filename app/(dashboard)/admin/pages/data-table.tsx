"use client";
import { Setting } from "@/prisma/client";
import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pencil } from "lucide-react";
import PageDialog from "@/components/website/page-dialog";

export function DataTable({ pages }: { pages: Setting[] }) {
  const [openDialoge, setOpenDialoge] = useState(false);
  const [page, setPage] = useState<Setting | null>(null);

  return (
    <>
      <div className="flex flex-wrap gap-2 items-center justify-between mb-5">
        <h2 className="text-2xl text-theme-blue">Static Pages</h2>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableCaption>A list of website static pages.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Page</TableHead>
              <TableHead>Last Update On</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pages.map((page) => (
              <TableRow key={page.id}>
                <TableCell className="capitalize">
                  {page.key.replaceAll("-", " ")}
                </TableCell>
                <TableCell>
                  {new Date(page.updatedAt).toLocaleString("en-US", {
                    year: "numeric",
                    month: "numeric",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </TableCell>
                <TableCell>
                  <Pencil
                    width={18}
                    className="text-blue-400 cursor-pointer"
                    onClick={() => {
                      setOpenDialoge(true);
                      setPage(page);
                    }}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {openDialoge && (
        <PageDialog
          open={openDialoge}
          onClose={() => {
            setOpenDialoge(false);
            setPage(null);
          }}
          page={page as Setting}
        />
      )}
    </>
  );
}
