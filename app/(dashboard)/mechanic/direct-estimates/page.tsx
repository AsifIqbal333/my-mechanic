import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getEstimates } from "@/lib/fetchers";
import { DataTable } from "./data-table";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";

export default async function Page() {
  const session = await getSession();
  if (!session?.user || session.user.role !== "mechanic") {
    redirect("/login");
  }

  const estimates = await getEstimates(session.user.id);

  return (
    <Section className="mt-3 md:!pr-5">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg md:text-xl text-theme-blue">Direct Estimates</h2>
        {session.user.role === "mechanic" && (
          <Link href="/mechanic/direct-estimates/create">
            <Button
              variant="theme-blue"
              size="xs"
              className="flex items-center justify-center rounded-lg text-white flex-shrink-0 text-xs md:text-sm"
            >
              <PlusCircle size={16} className="mr-2" />
              <span>Create New</span>
            </Button>
          </Link>
        )}
      </div>

      <DataTable data={estimates} />
    </Section>
  );
}
