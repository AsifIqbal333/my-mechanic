"use client";

import { Appointment } from "@/prisma/client";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { DataTable } from "./data-table";

function AppointmentTable({ appointments }: { appointments: Appointment[] }) {
  const [search, setSearch] = useState("");

  // Filter data based on the search query
  const filteredData = useMemo(
    () =>
      appointments.filter((row) =>
        Object.values(row).some((value) =>
          String(value).toLowerCase().includes(search.toLowerCase())
        )
      ),
    [search]
  );

  return (
    <>
      <Input
        type="search"
        placeholder="Search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full my-3"
      />

      <DataTable data={filteredData} />
    </>
  );
}

export default AppointmentTable;
