"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { RentalCar, RentalCarRequest } from "@/prisma/client";
import { Clock } from "lucide-react";
import { FlightClassSVG } from "../svgs";
import Image from "next/image";
import { Badge } from "../ui/badge";
import { useState } from "react";
import Link from "next/link";
import CarRentalDialog from "./car-rental-dialog";

export default function RentalCarView({
  cars,
  className,
  canRequest,
  userId,
  userRentalCarRequests,
}: {
  cars: RentalCar[];
  userRentalCarRequests: RentalCarRequest[];
  canRequest: boolean;
  userId?: string;
  className?: string;
}) {
  const [openDialog, setOpenDialog] = useState(false);
  const [rentalCar, setRentalCar] = useState<RentalCar | null>(null);

  return (
    <>
      <div className={cn("mt-10 space-y-4", className)}>
        {cars.map((car) => {
          const isAvaiable = car.status === "available";
          const isRequested = userRentalCarRequests.some(
            (request) =>
              request.rentalCarId === car.id &&
              request.status === "pending" &&
              request.userId === userId
          );

          return (
            <Card
              key={car.id}
              className="mx-auto w-full overflow-hidden border shadow-lg"
            >
              {/* p-4 sm:p-6 */}
              <CardContent className="p-0">
                <div className="flex flex-col items-center gap-5 md:flex-row  p-6">
                  {/* Car image */}
                  <div className="relative h-32 w-full p-2 md:w-56">
                    <Image
                      src={car.image}
                      alt={car.title}
                      className="object-contain"
                      priority={true}
                      fill={true}
                    />
                  </div>
                  {/* Car info */}
                  <div className="flex flex-1 flex-col items-center md:items-start">
                    <h3 className="text-lg font-bold ">{car.title}</h3>
                    {/* Car meta info */}
                    <div className="mt-5 flex items-center justify-between gap-4 text-sm text-gray-600 md:justify-start">
                      <div className="flex items-center">
                        <Clock size={16} className="mr-1" />
                        <span className="ml-1">{car.seats} seats</span>
                      </div>
                      <div className="flex items-center">
                        <FlightClassSVG />
                        <span className="ml-1">Class: {car.class}</span>
                      </div>
                    </div>
                  </div>
                  {/* Price */}
                  <div className="flex w-full flex-wrap justify-center gap-4 sm:w-auto md:flex-col md:items-center">
                    <div className="flex items-center gap-2 text-right">
                      <div className="text-sm font-semibold text-gray-800">
                        From USD
                      </div>
                      <div className="text-theme text-2xl font-semibold">
                        {car.price}
                      </div>
                    </div>
                    {canRequest ? (
                      <Button
                        variant="white"
                        className="w-full px-16 md:w-auto"
                        onClick={() => {
                          setOpenDialog(true);
                          setRentalCar(car);
                        }}
                        disabled={!isAvaiable || isRequested}
                      >
                        {isRequested ? "Request Pending" : "Request Car"}
                      </Button>
                    ) : (
                      <Link href="/login">
                        <Button
                          variant="white"
                          className="w-full px-16 md:w-auto"
                        >
                          Login to book
                        </Button>
                      </Link>
                    )}
                    {!isAvaiable && (
                      <Badge className="bg-theme-blue hover:bg-theme-blue">
                        Not Available
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Rental car dialog */}
      <CarRentalDialog
        open={openDialog}
        onClose={() => {
          setOpenDialog(false);
          setRentalCar(null);
        }}
        carRental={rentalCar as RentalCar}
      />
    </>
  );
}
