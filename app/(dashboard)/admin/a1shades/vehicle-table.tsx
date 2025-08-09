"use client";

import { ShadeSize } from "@/prisma/client";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import { useSearch } from "@/hooks/use-search";

function VehicleTable({ shadeSizes }: { shadeSizes: ShadeSize[] }) {
  const [search, setSearch] = useState("");
  const [data, setData] = useState<ShadeSize[]>(shadeSizes);

  // Filter data based on the search query
  const filteredData = useSearch(data, search);

  return (
    <>
      <Input
        type="search"
        placeholder="Search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full my-3"
      />

      <DataTable columns={columns} data={filteredData} />
    </>
  );
}

export default VehicleTable;
