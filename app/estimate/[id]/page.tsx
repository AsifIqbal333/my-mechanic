import React from "react";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import Link from "next/link";
import { TimeSlot, User, Wallet } from "@/prisma/client";
import { EstimateRequestWithQuery, EstimateWithSection } from "@/types";
import Estimate from "@/components/website/estimate";
import { getUserWallet } from "@/lib/fetchers";
import Image from "next/image";
import { Mail } from "lucide-react";
import { sendEstimateStatusChangeEmail } from "@/lib/actions/emails";
import { format } from "date-fns";

export default async function Page({
  params,
}: {
  params: {
    id: string;
  };
}) {
  // console.log(chalk.red(JSON.stringify(searchParams)));

  const session = await getSession();

  // Fetch repair estimate by ID and include parts
  const estimate = (await prisma.estimate.findUnique({
    where: {
      id: params.id,
    },
    include: {
      mechanic: true,
      sections: {
        include: {
          parts: true,
        },
      },
      user: true,
      timeSlots: true,
    },
  })) as EstimateWithSection;

  if (!estimate) {
    notFound();
  }

  let user: User | null = null;
  let wallet: Wallet | null = null;

  if (session?.user) {
    user = (await prisma.user.findUnique({
      where: {
        id: session.user.id,
      },
    })) as User;

    wallet = await getUserWallet(session.user.id);
  }

  const isAdmin = session?.user
    ? session.user.role === "admin" || session.user.id === estimate.mechanicId
    : false;

  // check weather the estimate is viewed or not
  if (!estimate.viewedAt && !isAdmin) {
    await prisma.estimate.update({
      where: {
        id: estimate.id,
      },
      data: {
        viewedAt: new Date(),
      },
    });

    let url = `${process.env.BASE_URL!}/${estimate.mechanic.role}/`;
    if (estimate.estimateRequestId) {
      url += `estimate-requests/${estimate.estimateRequestId}`;
    } else if (estimate.uploadEstimateId) {
      url += `estimates-uploaded/${estimate.uploadEstimateId}`;
    } else {
      url += `direct-estimates/${estimate.id}`;
    }

    // notify mechanic about estimate has been viewed only in production mode
    if (process.env.NODE_ENV !== "development") {
      sendEstimateStatusChangeEmail(estimate.mechanic.email, "viewed", url);
    }
  }

  let estimateRequest: EstimateRequestWithQuery | null = null;

  if (estimate.estimateRequestId) {
    estimateRequest = await prisma.estimateRequest.findUnique({
      where: {
        id: estimate.estimateRequestId!,
        // query: {
        //   email: session.user.email,
        // },
      },
      include: {
        query: true,
        vehicle: true,
      },
    });
  }

  const phone = user ? user.phone : estimate.user?.phone;
  const email = user ? user.email : estimate.user?.email;

  const acceptedSlot = estimate.timeSlots.find(
    (slot: TimeSlot) => slot.status === "accepted"
  );

  return (
    <>
      <div className="border rounded md:mx-5 lg:md-10">
        {/* header for laptop */}
        <div className="bg-[#FFC638] hidden md:flex md:flex-row md:items-center md:justify-between rounded-t p-3">
          <div className="order-2 md:order-1 mt-2 md:mt-0">
            <h3 className="text-2xl font-bold pb-2">Repair Estimate</h3>
            {email ? (
              <div className="flex items-center gap-2">
                <Mail width={18} />
                <p className="text-sm">{email}</p>
              </div>
            ) : (
              <p className="text-gray-800 text-base capitalize">
                Skip the middleman, work directly with your mechanic!
              </p>
            )}
          </div>
          <Link className="flex-none order-1 md:order-2" href="/">
            <div className="relative w-28 h-16 sm:w-24 sm:h-16 lg:w-32 lg:h-20">
              <Image
                src="/images/logominimalist.jpg"
                alt="My Mechanic"
                priority={true}
                fill={true}
                className="object-contain"
              />
            </div>
          </Link>
        </div>
        {/* header for mobile */}
        <div className="bg-[#FFC638] flex items-center justify-between rounded-t p-3 md:hidden">
          <div className="mt-2 md:mt-0">
            <h3 className="text-2xl font-bold pb-2">Repair Estimate</h3>
            {estimateRequest && (
              <>
                <div className="flex items-center gap-3">
                  <div className="relative w-10 h-8">
                    <Image
                      src="/images/carsymbol.png"
                      alt="Car"
                      priority={true}
                      fill={true}
                      className="object-contain"
                    />
                  </div>
                  <p className="text-gray-800 text-base font-semibold">
                    {estimateRequest.vehicle.year}{" "}
                    {estimateRequest.vehicle.make}{" "}
                    {estimateRequest.vehicle.model}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative w-10 h-8">
                    <Image
                      src="/images/car-engine.png"
                      alt="Car"
                      priority={true}
                      fill={true}
                      className="object-contain"
                    />
                  </div>
                  <p className="text-gray-800 text-base font-semibold">
                    {estimateRequest.vehicle.engineSize}
                  </p>
                </div>
              </>
            )}

            {email ? (
              <div className="flex items-center gap-2">
                <Mail width={18} />
                <p className="text-sm">{email}</p>
              </div>
            ) : (
              <p className="text-gray-800 text-base capitalize">
                Skip the middleman, work directly with your mechanic!
              </p>
            )}
          </div>
          <Link className="flex-none" href="/">
            <div className="relative w-28 h-16 sm:w-24 sm:h-16 lg:w-32 lg:h-20">
              <Image
                src="/images/logominimalist.jpg"
                alt="My Mechanic"
                priority={true}
                fill={true}
                className="object-contain"
              />
            </div>
          </Link>
        </div>

        {/* content */}
        <div className="p-6">
          {/* {(user || estimateRequest) && (
          <>
            <hr className="h-0.5 bg-gray-500" />
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {user && (
                <div className="space-y-2">
                  <h3 className="bg-[#FFC638] p-1.5 text-base font-medium w-full">
                    Customer{user && `: ${user.name}`}
                  </h3>
                  {estimateRequest && (
                    <div className="flex items-center gap-2">
                      <MapPin width={18} />
                      <p className="text-sm">
                        {estimateRequest.streat + " " + estimateRequest.unit},{" "}
                        {estimateRequest.zip}
                      </p>
                    </div>
                  )}

                  {phone && (
                    <div className="flex items-center gap-2">
                      <Phone width={18} />
                      <p className="text-sm">{phone}</p>
                    </div>
                  )}

                  {email && (
                    <div className="flex items-center gap-2">
                      <Mail width={18} />
                      <p className="text-sm">{email}</p>
                    </div>
                  )}
                </div>
              )}

              {estimateRequest && (
                <div className="space-y-2 hidden md:block">
                  <h3 className="bg-[#FFC638] p-1.5 text-base font-medium">
                    Vehicle Information
                  </h3>

                  <div className="flex items-center">
                    <p className="font-semibold text-base w-[40%]">Vehicle:</p>
                    <p>
                      {estimateRequest.vehicle.year}{" "}
                      {estimateRequest.vehicle.make}
                    </p>
                  </div>
                  <div className="flex items-center">
                    <p className="font-semibold text-base w-[40%]">Model:</p>
                    <p>{estimateRequest.vehicle.model}</p>
                  </div>
                  <div className="flex items-center">
                    <p className="font-semibold text-base w-[40%]">Cylinder:</p>
                    <p>{estimateRequest.vehicle.engineSize}</p>
                  </div>
                </div>
              )}
            </div>
            <hr className="h-0.5 bg-gray-500" />
          </>
        )} */}

          <Estimate
            estimate={estimate}
            isAdmin={isAdmin}
            walletBalance={wallet ? Number(wallet.balance) : null}
            userId={user ? user.id : null}
          />
        </div>
      </div>
      {acceptedSlot && (
        <div className="flex flex-col gap-1 items-center justify-center mt-5">
          <span className="text-base font-medium capitalize">
            Appointment confirmed
          </span>
          <span className="text-base font-medium capitalize">
            {format(acceptedSlot.startTime, "MMMM d, EEEE hh:mm a")}
          </span>
        </div>
      )}
    </>
  );
}
