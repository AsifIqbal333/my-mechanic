import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getTransports } from "@/lib/fetchers";
import { columns } from "./columns";
import { DataTable } from "./data-table";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Upload, CirclePlus } from "lucide-react";
import { Vehicle } from "@/prisma/client";
import VehicleTable from "./vehicle-table";

export default async function Page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const data: Vehicle[] = await getTransports();

  return (
    <Section className="mt-3 !pr-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-5">Vehicles</h2>
        <div className="flex items-center gap-3 flex-wrap">
          <Link href="/admin/vehicles/add">
            <Button
              variant="theme-blue"
              size="sm"
              className="h-8 flex items-center gap-0.5 md:gap-2"
            >
              <CirclePlus width={18} />
              <span>Add New</span>
            </Button>
          </Link>
          <Link href="/admin/vehicles/upload">
            <Button
              variant="theme-blue"
              size="sm"
              className="h-8 flex items-center gap-0.5 md:gap-2"
            >
              <Upload width={18} />
              <span>Upload New</span>
            </Button>
          </Link>
        </div>
      </div>
      {/* <DataTable columns={columns} data={data} /> */}
      <VehicleTable vehicles={data} />
    </Section>
  );
}
