"use client";

import { Vehicle } from "@/prisma/client";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import { useSearch } from "@/hooks/use-search";

function VehicleTable({ vehicles }: { vehicles: Vehicle[] }) {
  const [search, setSearch] = useState("");
  const [data, setData] = useState<Vehicle[]>(vehicles);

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
