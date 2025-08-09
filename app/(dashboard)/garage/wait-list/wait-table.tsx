"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSearch } from "@/hooks/use-search";
import { WaitList } from "@/prisma/client";
import React, { useState } from "react";
import { DataTable } from "./data-table";
import { columns } from "./columns";

export default function WaitTable({ data }: { data: WaitList[] }) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");

  // Filter data based on the search query
  const filteredData = useSearch(data, search, type === "all" ? "" : type);

  return (
    <div>
      <div className="flex items-center gap-3">
        <Input
          type="search"
          placeholder="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full my-3"
        />
        <Select value={type} onValueChange={setType}>
          <SelectTrigger>
            <SelectValue placeholder="Device Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="iPhone">iPhone</SelectItem>
            <SelectItem value="android">Android</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable columns={columns} data={filteredData} />
    </div>
  );
}
