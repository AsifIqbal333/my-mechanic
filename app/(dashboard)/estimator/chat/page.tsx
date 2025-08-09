import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Section from "@/components/website/section";
import { getSenders } from "@/lib/fetchers";
import { DataTable } from "./data-table";

export default async function Chat() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }
  // Chat logic goes here...
  const senders = await getSenders(session.user.id);

  return (
    <Section className="mt-3 !pr-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-5">Chat</h2>
      </div>
      <DataTable data={senders} userId={session.user.id} />
    </Section>
  );
}
