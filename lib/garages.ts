import { services, makes } from "./../data";
import { unstable_cache } from "next/cache";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function getGarages() {
  return await unstable_cache(
    async () => {
      return await prisma.garage.findMany({
        include: {
          _count: {
            select: { makes: true, services: true },
          },
        },
      });
    },
    [`garages`],
    {
      revalidate: 86000,
      tags: [`garages`],
    }
  )();
}

export async function getUniqueZipCodes() {
  return await unstable_cache(
    async () => {
      const garages = await prisma.garage.findMany({
        select: { zipCode: true },
        where: { NOT: { zipCode: null } },
        distinct: ["zipCode"],
      });
      return garages.map((g) => g.zipCode).filter(Boolean) as string[];
    },
    [`garages`],
    {
      revalidate: 86000,
      tags: [`garages`],
    }
  )();
}

export async function getGarageByUser(userId: string) {
  return await unstable_cache(
    async () => {
      return await prisma.garage.findUnique({
        where: {
          userId,
        },
      });
    },
    [`${userId}-garage`],
    {
      revalidate: 86000,
      tags: [`${userId}-garage`],
    }
  )();
}

export async function getGarageId(userId?: string) {
  if (!userId) {
    const session = await getSession();
    userId = session?.user.id;
  }

  return await unstable_cache(
    async () => {
      const garage = await prisma.garage.findUnique({
        where: {
          userId,
        },
        select: {
          id: true,
        },
      });

      return garage?.id;
    },
    [`${userId}-garage`],
    {
      revalidate: 86000,
      tags: [`${userId}-garage`],
    }
  )();
}

export async function getGarageBySubdomain(subdomain: string) {
  return await prisma.garage.findUnique({
    where: {
      subdomain,
    },
    include: {
      makes: {
        include: { make: true },
      },
      services: { include: { service: true } },
    },
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.garage.findUnique({
  //       where: {
  //         subdomain,
  //       },
  //       include: {
  //         makes: {
  //           include: { make: true },
  //         },
  //         services: { include: { service: true } },
  //       },
  //     });
  //   },
  //   [`${subdomain}-garage`],
  //   {
  //     revalidate: 86000,
  //     tags: [`${subdomain}-garage`],
  //   }
  // )();
}

export async function getGarageBySubdomainNoRelation(subdomain: string) {
  return await prisma.garage.findUnique({
    where: {
      subdomain,
    },
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.garage.findUnique({
  //       where: {
  //         subdomain,
  //       },
  //     });
  //   },
  //   [`${subdomain}-garage`],
  //   {
  //     revalidate: 86000,
  //     tags: [`${subdomain}-garage`],
  //   }
  // )();
}

export async function fetchGaragesMakes(garageId: string) {
  return await unstable_cache(
    async () => {
      return await prisma.garageMake.findMany({
        where: {
          garageId: garageId,
        },
        include: {
          make: true,
        },
      });
    },
    [`${garageId}-makes`],
    {
      revalidate: 86000,
      tags: [`${garageId}-makes`],
    }
  )();
}

export async function getGarageMakesIds(userId: string) {
  const garageId = await getGarageId(userId);

  return await unstable_cache(
    async () => {
      const garages = await prisma.garageMake.findMany({
        where: {
          garageId: garageId,
          active: true,
        },
      });

      return garages.map((item) => item.makeId);
    },
    [`${garageId}-makes`],
    {
      revalidate: 86000,
      tags: [`${garageId}-makes`],
    }
  )();
}

export async function getGarageServicesIds(userId: string) {
  const garageId = await getGarageId(userId);

  return await unstable_cache(
    async () => {
      const garages = await prisma.garageService.findMany({
        where: {
          garageId: garageId,
          active: true,
        },
      });

      return garages.map((item) => item.serviceId);
    },
    [`${garageId}-services`],
    {
      revalidate: 86000,
      tags: [`${garageId}-services`],
    }
  )();
}

export async function getAppointmentRequests(userId?: string) {
  const garageId = await getGarageId(userId);

  return await unstable_cache(
    async () => {
      return await prisma.appointment.findMany({
        where: {
          ...(garageId && {
            garageId,
          }),
        },
        include: {
          garage: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      });
    },
    [`${garageId}-appointments`],
    {
      revalidate: 86400,
      tags: [`${garageId}-appointments`],
    }
  )();
}

export async function getAppointmentRequest(id: string) {
  return await unstable_cache(
    async () => {
      return await prisma.appointment.findUnique({
        where: {
          id,
        },
      });
    },
    [`${id}-appointment`],
    {
      revalidate: 86400,
      tags: [`${id}-appointment`],
    }
  )();
}

export async function getWaitlistByUser(userId: string) {
  return await unstable_cache(
    async () => {
      return await prisma.waitList.findMany({
        where: {
          userId,
        },
      });
    },
    [`${userId}-wait-list`],
    {
      revalidate: 86000,
      tags: [`${userId}-wait-list`],
    }
  )();
}
