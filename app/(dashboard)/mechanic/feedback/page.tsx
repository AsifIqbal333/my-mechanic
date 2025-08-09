import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Section from "@/components/website/section";
import { InfoAlert } from "@/components/dashboard/alert";
import { FeedbackForm } from "@/components/forms/feedback";

export default async function Page() {
  const session = await getSession();
  if (!session?.user || session.user.role !== "mechanic") {
    redirect("/login");
  }
  return (
    <Section className="mt-3 !pr-5 px-0">
      <InfoAlert
        heading=""
        content="Please lets us know if you have any suggesstion or new feature you want to add us or you face any error on the site."
      />

      <FeedbackForm userId={session.user.id} />
    </Section>
  );
}
