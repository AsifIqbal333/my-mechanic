"use server";

import prisma from "@/lib/prisma";
import { BookingFormData, FormattedSchedule, GarageData } from "@/types";
import { revalidateTag } from "next/cache";
import { RESTRICTED_SUBDOMAINS } from "../utils";
import { getGarageId } from "../garages";
import { sendNewAppoinmentRequest } from "./emails";
import { Garage } from "@/prisma/client";

export const updateGarage = async (data: GarageData, garageId: string) => {
  try {
    // Check against restricted list
    if (RESTRICTED_SUBDOMAINS.includes(data.subdomain.toLowerCase())) {
      return {
        success: false,
        message: "This subdomain is restricted. Please choose another.",
      };
    }

    // Check uniqueness in database
    const existingGarage = await prisma.garage.findFirst({
      where: {
        subdomain: data.subdomain.toLowerCase(),
        ...(garageId && { id: { not: garageId } }),
      },
    });

    if (existingGarage) {
      return {
        success: false,
        message: "This subdomain is already in use. Please choose another.",
      };
    }

    const garage = await prisma.garage.update({
      where: {
        id: garageId,
      },
      data: data,
    });

    revalidateTag(`${garage.userId}-garage`);
    revalidateTag(`${garage.subdomain}-garage`);
    revalidateTag(`garages`);

    return {
      success: true,
      message: "Garage information successfully updated.",
    };
  } catch (error: any) {
    return {
      success: false,
      message:
        error.code === "P2002" ? "subdomain is already taken" : error.message,
    };
  }
};

export const upsertGarageMake = async (makeId: string, active: boolean) => {
  try {
    const garageId = (await getGarageId()) as string;
    let garageMake = await prisma.garageMake.findFirst({
      where: {
        garageId,
        makeId,
      },
    });

    if (garageMake) {
      await prisma.garageMake.update({
        where: {
          id: garageMake.id,
        },
        data: {
          active,
        },
      });
    } else {
      garageMake = await prisma.garageMake.create({
        data: {
          garageId,
          makeId,
          active: true,
        },
      });
    }

    const garage = await prisma.garage.findFirst({
      where: { id: garageMake.garageId },
      select: {
        id: true,
        subdomain: true,
      },
    });
    revalidateTag(`${garageMake.garageId}-makes`);
    revalidateTag(`${garage?.subdomain}-garage`);

    return {
      success: true,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const upsertGarageService = async (
  serviceId: string,
  active: boolean
) => {
  try {
    const garageId = (await getGarageId()) as string;
    let garageService = await prisma.garageService.findFirst({
      where: {
        garageId,
        serviceId,
      },
    });

    if (garageService) {
      await prisma.garageService.update({
        where: {
          id: garageService.id,
        },
        data: {
          active,
        },
      });
    } else {
      garageService = await prisma.garageService.create({
        data: {
          garageId,
          serviceId,
          active: true,
        },
      });
    }

    const garage = await prisma.garage.findFirst({
      where: { id: garageService.garageId },
      select: {
        id: true,
        subdomain: true,
      },
    });
    revalidateTag(`${garageService.garageId}-services`);
    revalidateTag(`${garage?.subdomain}-garage`);

    return {
      success: true,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const bookAppointment = async (
  subdomain: string,
  data: BookingFormData
) => {
  try {
    const garage = (await prisma.garage.findUnique({
      where: {
        subdomain,
      },
    })) as Garage;

    // create appointment
    const appointment = await prisma.appointment.create({
      data: {
        garageId: garage.id,
        name: data.name,
        phoneNumber: data.phoneNumber,
        vehicleBrand: data.vehicleBrand,
        vehicleYear: data.vehicleYear,
        vehicleModel: data.vehicleModel,
        services: JSON.stringify(data.services),
        issue: data.issueDescription,
        attachments: JSON.stringify(data.attachments),
      },
    });
    // send email to garage owner
    const link = `${process.env.BASE_URL!}/garage/appointment-requests/${
      appointment.id
    }`;
    sendNewAppoinmentRequest(garage.email!, link);

    revalidateTag(`${garage.id}-appointments`);

    return {
      success: true,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const viewedAppointmentRequest = async (id: string) => {
  try {
    const appointment = await prisma.appointment.update({
      where: { id },
      data: {
        viewed: true,
      },
    });

    revalidateTag(`${appointment.id}-appointment`);
    revalidateTag(`${appointment.garageId}-appointments`);

    return {
      success: true,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};

export const addToWaitList = async (data: {
  userId: string;
  name: string;
  email: string;
  phone: string | null;
  deviceType: string;
}) => {
  try {
    const existingToList = await prisma.waitList.findFirst({
      where: {
        userId: data.userId,
        deviceType: data.deviceType,
        OR: [{ email: data.email }, { phone: data.phone }],
      },
    });

    if (existingToList) {
      return {
        success: false,
        message:
          "You have already been added to the wait list. Please stay tuned.",
      };
    }

    await prisma.waitList.create({
      data: data,
    });

    revalidateTag(`${data.userId}-wait-list`);

    return {
      success: true,
      message: "You have been added to the wait list. Please stay tuned.",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message,
    };
  }
};
