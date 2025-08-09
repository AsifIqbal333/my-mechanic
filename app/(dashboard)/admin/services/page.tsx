import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { fetchServices } from "@/lib/fetchers";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { Service } from "@/prisma/client";
import DataTable from "./data-table";

export default async function Page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const data: Service[] = await fetchServices();
  // console.log(data[0]);

  return (
    <Section className="mt-3 !pr-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-5">Services Offer</h2>
        <Link href="/admin/services/new">
          <Button
            variant="theme-blue"
            size="sm"
            className="h-8 flex items-center gap-0.5 md:gap-2"
          >
            <Upload width={18} />
            <span>Add New</span>
          </Button>
        </Link>
      </div>
      <DataTable data={data} />
    </Section>
  );
}
