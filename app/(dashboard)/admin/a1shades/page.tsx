import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getShadeSizes } from "@/lib/fetchers";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Upload, CircleDollarSign } from "lucide-react";
import { ShadeSize } from "@/prisma/client";
import VehicleTable from "./vehicle-table";

export default async function Page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const data: ShadeSize[] = await getShadeSizes();

  return (
    <Section className="mt-3 !pr-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-5">Shade Sizes</h2>
        <div className="flex items-center gap-3 flex-wrap">
          <Link href="/admin/a1shades/prices-content">
            <Button
              variant="theme-blue"
              size="sm"
              className="h-8 flex items-center gap-0.5 md:gap-2"
            >
              <CircleDollarSign width={18} />
              <span>Set Prices & Content</span>
            </Button>
          </Link>
          <Link href="/admin/a1shades/upload">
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

      <VehicleTable shadeSizes={data} />
    </Section>
  );
}
