import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/auth";
import Heading from "@/components/website/heading";
import RentalCarView from "@/components/website/rental-car-view";
import Section from "@/components/website/section";
import { getRentalCars, getUserRentalCarRequests } from "@/lib/fetchers";
import Image from "next/image";
import Link from "next/link";
import React from "react";

export default async function Page() {
  const session = await getSession();
  const cars = await getRentalCars(true);
  const userRentalCarRequests = await getUserRentalCarRequests(
    session?.user?.id
  );

  // Check if the user is a customer
  const canRequest = session?.user?.role === "user";

  return (
    <Section className="mt-8">
      <Heading title="Rental Cars" className="text-theme-blue" />
      {/* Card */}
      <div className="max-w-4xl mx-auto p-5 md:mt-2 pb-10">
        <p className="mt-2 font-normal text-center mb-5">
          {
            "Experience the quality of our repairs firsthand through our well-maintained, high-mileage rental cars. At our auto repair shop, we offer rental cars for an additional charge to provide convenience to our customers. You'll witness our high standards of repair through the top-notch performance of our rental vehicles. Please note that rental cars are available for certain repairs only and can be selected when finalizing your online repair request."
          }
        </p>
        <Link href="/" className="flex items-center justify-center">
          <Button variant="white">Back to home page</Button>
        </Link>
      </div>

      <RentalCarView
        cars={cars}
        canRequest={canRequest}
        userRentalCarRequests={userRentalCarRequests}
        userId={session?.user?.id}
        className="mt-2"
      />
      {/* <div className="mt-10">
        <div className="mt-8 px-0 lg:px-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            <CarView />
            <CarView />
            <CarView />
            <CarView />
          </div>
        </div>
      </div> */}
    </Section>
  );
}
