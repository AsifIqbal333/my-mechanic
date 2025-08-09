import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getRentalCars, getUserRentalCarRequests } from "@/lib/fetchers";
import Section from "@/components/website/section";
import RentalCarView from "@/components/website/rental-car-view";

export default async function Page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const userId = session.user.id;
  const cars = await getRentalCars(true);
  const userRentalCarRequests = await getUserRentalCarRequests(userId);

  return (
    <Section className="mt-3 !pr-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-5">Rental Cars</h2>
      </div>

      <RentalCarView
        cars={cars}
        canRequest={true}
        userRentalCarRequests={userRentalCarRequests}
        userId={userId}
        className="mt-2"
      />
    </Section>
  );
}
