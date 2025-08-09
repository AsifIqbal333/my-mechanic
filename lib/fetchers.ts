import { unstable_cache } from "next/cache";
import prisma from "@/lib/prisma";
import { capitalize, formatMinutesToHours, maskEmail, maskText } from "./utils";
import { Sender } from "@/types";
import {
  LaborTime,
  MechanicEstimate,
  Vehicle,
  Wallet,
  WorkingSchedule,
} from "@/prisma/client";

export async function getMechanicId() {
  const mechanic = await prisma.user.findFirst({
    where: {
      role: "mechanic",
    },
    select: {
      id: true,
    },
  });

  return mechanic?.id;
  // return await unstable_cache(
  //   async () => {
  //     const mechanic = await prisma.user.findFirst({
  //       where: {
  //         role: "mechanic",
  //       },
  //       select: {
  //         id: true,
  //       },
  //     });

  //     return mechanic?.id;
  //   },
  //   [``],
  //   {
  //     revalidate: 900,
  //     tags: [``],
  //   }
  // )();
}

export async function getEstimateRequestsFormatted(
  userId?: string,
  role?: string
) {
  let requests = await prisma.estimateRequest.findMany({
    where: {
      ...(userId && {
        mechanicEstimates: {
          some: {
            mechanicId: userId as string,
          },
        },
        OR: [
          {
            estimates: {
              none: {
                status: "accepted",
              },
            },
          },
          {
            estimates: {
              some: {
                mechanicId: userId,
                status: "accepted",
              },
            },
          },
        ],
        // estimates: {
        //   some: {
        //     mechanicId: userId as string,
        //   },
        // },
      }),
    },
    include: {
      service: true,
      mechanicEstimates: true,
      estimates: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // let mechanicEstimate: MechanicEstimate | null | undefined = null;
  // if (userId && requests.length > 0) {
  //   mechanicEstimate = requests[0].mechanicEstimates.find(
  //     (item) => item.mechanicId === userId
  //   );
  // }

  return requests.map((request) => {
    const mechanicEstimate = request.mechanicEstimates.find(
      (item) => item.mechanicId === userId
    ) as MechanicEstimate;

    return {
      id: request.id,
      mechanicId: mechanicEstimate?.mechanicId,
      mechanicEstimateId: mechanicEstimate ? mechanicEstimate.id : "",
      type: request.service.type.replaceAll("-", " "),
      service: request.service.name,
      zip: request.zip,
      phone:
        role === "estimator" || mechanicEstimate?.status === "pending"
          ? maskText(request.phone!)
          : request.phone,
      viewed: mechanicEstimate ? mechanicEstimate.viewed : true,
      status: request.status,
      createdAt: request.createdAt.toLocaleString("en-US", {
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.estimateRequest.findMany({
  //       where: {
  //         ...(userId && { mechanicId: userId }),
  //       },
  //       include: {
  //         service: true,
  //       },
  //       orderBy: {
  //         createdAt: "desc",
  //       },
  //     });
  //   },
  //   [`${userId}-estimates-requests`, "estimates-requests"],
  //   {
  //     revalidate: 900,
  //     tags: [`${userId}-estimates-requests`, "estimates-requests"],
  //   }
  // )();
}

export async function getEstimateRequests(userId?: string) {
  return await prisma.estimateRequest.findMany({
    where: {
      // ...(userId && { mechanicId: userId }),
      ...(userId && {
        mechanicEstimates: {
          some: {
            mechanicId: userId as string,
          },
        },
      }),
    },
    include: {
      service: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.estimateRequest.findMany({
  //       where: {
  //         ...(userId && { mechanicId: userId }),
  //       },
  //       include: {
  //         service: true,
  //       },
  //       orderBy: {
  //         createdAt: "desc",
  //       },
  //     });
  //   },
  //   [`${userId}-estimates-requests`, "estimates-requests"],
  //   {
  //     revalidate: 900,
  //     tags: [`${userId}-estimates-requests`, "estimates-requests"],
  //   }
  // )();
}

export async function getEstimateRequest(
  requestId: string,
  mechanicId?: string
) {
  return await prisma.estimateRequest.findUnique({
    where: {
      id: requestId,
      ...(mechanicId && {
        OR: [
          {
            estimates: {
              none: {
                status: "accepted",
              },
            },
          },
          {
            estimates: {
              some: {
                mechanicId: mechanicId,
                status: "accepted",
              },
            },
          },
        ],
      }),
    },
    include: {
      // mechanic: true,
      query: true,
      vehicle: true,
      service: true,
      queries: {
        where: {
          mechanicId: mechanicId,
        },
      },
      estimateRequestAnswers: {
        include: {
          question: true,
          queries: {
            where: {
              mechanicId: mechanicId,
            },
          },
        },
      },
      mechanicEstimates: {
        include: {
          mechanic: true,
        },
      },
      estimates: {
        where: {
          mechanicId: mechanicId,
        },
        include: {
          mechanic: true,
          sections: {
            include: {
              parts: true,
            },
          },
        },
      },
    },
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.estimateRequest.findUnique({
  //       where: {
  //         id: requestId,
  //       },
  //       include: {
  //         mechanic: true,
  //         query: true,
  //         vehicle: true,
  //         service: true,
  //         estimateRequestAnswers: {
  //           include: {
  //             question: true,
  //           },
  //         },
  //       },
  //     });
  //   },
  //   [`${requestId}-estimate-request`],
  //   {
  //     revalidate: 900,
  //     tags: [`${requestId}-estimate-request`],
  //   }
  // )();
}

export async function getMessages(id: string, type: string) {
  return await prisma.message.findMany({
    where: {
      ...(type === "estimate-request" && { estimateRequestId: id }),
      ...(type === "upload-estimate" && { uploadEstimateId: id }),
    },
    orderBy: {
      createdAt: "desc",
    },
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.message.findMany({
  //       where: {
  //         ...(type === "estimate-request" && { estimateRequestId: id }),
  //         ...(type === "upload-estimate" && { uploadEstimateId: id }),
  //       },
  //       orderBy: {
  //         createdAt: "desc",
  //       },
  //     });
  //   },
  //   [`${id}-messages`],
  //   {
  //     revalidate: 900,
  //     tags: [`${id}-messages`],
  //   }
  // )();
}

export async function getChatMessages(id: string) {
  return await prisma.message.findMany({
    where: {
      OR: [
        {
          senderId: id,
        },
        { receiverId: id },
      ],
    },
    orderBy: {
      createdAt: "desc",
    },
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.message.findMany({
  //       where: {
  //         ...(type === "estimate-request" && { estimateRequestId: id }),
  //         ...(type === "upload-estimate" && { uploadEstimateId: id }),
  //       },
  //       orderBy: {
  //         createdAt: "desc",
  //       },
  //     });
  //   },
  //   [`${id}-messages`],
  //   {
  //     revalidate: 900,
  //     tags: [`${id}-messages`],
  //   }
  // )();
}

export async function getUploadedEstimates(userId?: string, role?: string) {
  const estimates = await prisma.uploadEstimate.findMany({
    where: {
      ...(userId && { mechanicId: userId }),
      // ...(userId && {
      //   mechanicUploadEstimates: {
      //     some: {
      //       mechanicId: userId as string,
      //     },
      //   },
      // }),
    },
    include: {
      query: true,
      // mechanicUploadEstimates: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return estimates.map((estimate) => ({
    id: estimate.id,
    mechanicId: estimate.mechanicId,
    // mechanicId:
    //   estimate.mechanicUploadEstimates.length > 0
    //     ? estimate.mechanicUploadEstimates[0].mechanicId
    //     : "",
    viewed: estimate.viewed,
    // viewed:
    //   estimate.mechanicUploadEstimates.length > 0
    //     ? estimate.mechanicUploadEstimates[0].viewed
    //     : false,
    email:
      role === "estimator"
        ? maskEmail(estimate.query.email!)
        : estimate.query.email,
    zip: estimate.query.zipCode,
    createdAt: estimate.createdAt,
  }));
  // return await unstable_cache(
  //   async () => {
  //     const estimates = await prisma.uploadEstimate.findMany({
  //       where: {
  //         ...(userId && { mechanicId: userId }),
  //       },
  //       include: {
  //         query: true,
  //       },
  //       orderBy: {
  //         createdAt: "desc",
  //       },
  //     });

  //     return estimates.map((estimate) => ({
  //       id: estimate.id,
  //       email: estimate.query.email,
  //       zip: estimate.query.zipCode,
  //       createdAt: estimate.createdAt,
  //     }));
  //   },
  //   [`${userId}-uploaded-estimates`, "uploaded-estimates"],
  //   {
  //     revalidate: 900,
  //     tags: [`${userId}-uploaded-estimates`, "uploaded-estimates"],
  //   }
  // )();
}

export async function getUploadedEstimateRequest(requestId: string) {
  return await prisma.uploadEstimate.findUnique({
    where: {
      id: requestId,
    },
    include: {
      query: true,
      vehicle: true,
      mechanic: true,
      estimates: {
        include: {
          sections: {
            include: {
              parts: true,
            },
          },
        },
      },
      // mechanicUploadEstimates: {
      //   include: {
      //     mechanic: true,
      //   },
      // },
    },
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.uploadEstimate.findUnique({
  //       where: {
  //         id: requestId,
  //       },
  //       include: {
  //         query: true,
  //         vehicle: true,
  //         mechanic: true,
  //       },
  //     });
  //   },
  //   [`${requestId}-uploaded-estimate`],
  //   {
  //     revalidate: 900,
  //     tags: [`${requestId}-uploaded-estimate`],
  //   }
  // )();
}

export async function getEstimates(mechanicId?: string) {
  return await unstable_cache(
    async () => {
      const estimates = await prisma.estimate.findMany({
        where: {
          ...(mechanicId && { mechanicId }),
          estimateRequestId: null,
          uploadEstimateId: null,
        },
        include: {
          user: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return estimates.map((estimate) => {
        return {
          id: estimate.id,
          email: estimate.user?.email ?? "-",
          phone: estimate.user?.phone,
          price: estimate.price,
          status: estimate.status,
          createdAt: estimate.createdAt,
        };
      });
    },
    [`${mechanicId}-estimates`, "estimates"],
    {
      revalidate: 86400,
      tags: [`${mechanicId}-estimates`, "estimates"],
    }
  )();
}

export async function getEstimate(estimateId: string) {
  return await unstable_cache(
    async () => {
      return await prisma.estimate.findUnique({
        where: {
          id: estimateId,
        },
        include: {
          sections: {
            include: {
              parts: true,
            },
          },
          checkout: true,
          user: true,
          vehicle: true,
          timeSlots: {
            where: {
              status: "accepted",
            },
          },
        },
      });
    },
    [`${estimateId}-estimate`],
    {
      revalidate: 86400,
      tags: [`${estimateId}-estimate`],
    }
  )();
}

export async function getEstimatorOfMechanic(mechanicId: string) {
  return await prisma.estimator.findFirst({
    where: {
      mechanicId,
    },
    include: {
      user: true,
    },
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.estimator.findFirst({
  //       where: {
  //         mechanicId,
  //       },
  //       include: {
  //         user: true,
  //       },
  //     });
  //   },
  //   [`${mechanicId}-estimator`],
  //   {
  //     revalidate: 900,
  //     tags: [`${mechanicId}-estimator`],
  //   }
  // )();
}

export async function getMechanic(userId: string) {
  return await unstable_cache(
    async () => {
      return await prisma.mechanic.findFirst({
        where: {
          userId,
        },
      });
    },
    [`${userId}-mechanic`],
    {
      revalidate: 86400,
      tags: [`${userId}-mechanic`],
    }
  )();
}

export async function getEstimatorMechanic(userId: string) {
  return await prisma.estimator.findFirst({
    where: {
      userId,
    },
    // include: {
    //   user: true,
    // },
  });
}

export async function getEstimator(userId: string) {
  return await prisma.estimator.findFirst({
    where: {
      mechanicId: userId,
    },
    include: {
      user: true,
    },
  });
}

export async function getCustomerUploadedEstimates(userId: string) {
  const estimates = await prisma.uploadEstimate.findMany({
    where: {
      mechanicId: userId,
      // mechanicUploadEstimates: {
      //   some: {
      //     mechanicId: userId as string,
      //   },
      // },
    },
    include: {
      query: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return estimates.map((estimate) => ({
    id: estimate.id,
    email: estimate.query.email,
    zip: estimate.query.zipCode,
    createdAt: estimate.createdAt,
  }));
  // return await unstable_cache(
  //   async () => {
  //     const estimates = await prisma.uploadEstimate.findMany({
  //       where: {
  //         mechanicId: userId,
  //       },
  //       include: {
  //         query: true,
  //       },
  //       orderBy: {
  //         createdAt: "desc",
  //       },
  //     });

  //     return estimates.map((estimate) => ({
  //       id: estimate.id,
  //       email: estimate.query.email,
  //       zip: estimate.query.zipCode,
  //       createdAt: estimate.createdAt,
  //     }));
  //   },
  //   [`${userId}-uploaded-estimates`],
  //   {
  //     revalidate: 900,
  //     tags: [`${userId}-uploaded-estimates`],
  //   }
  // )();
}

export async function getUsers(role: "user" | "mechanic") {
  return await prisma.user.findMany({
    where: {
      role: role,
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      mechanic: true,
      _count: {
        select: {
          mechanicmMakes: true,
        },
      },
    },
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.user.findMany({
  //       where: {
  //         role: role,
  //       },
  //       orderBy: {
  //         createdAt: "desc",
  //       },
  //       include: {
  //         _count: {
  //           select: {
  //             mechanicmMakes: true,
  //           },
  //         },
  //       },
  //     });
  //   },
  //   [`users`],
  //   {
  //     revalidate: 900,
  //     tags: [`users`],
  //   }
  // )();
}

export async function getUser(userId: string) {
  return await unstable_cache(
    async () => {
      return await prisma.user.findUnique({
        where: {
          id: userId,
        },
      });
    },
    [`${userId}-user`],
    {
      revalidate: 86400,
      tags: [`${userId}-user`],
    }
  )();
}

// fetch transports base on conditions
export async function getTransports() {
  return await prisma.vehicle.findMany({
    orderBy: {
      createdAt: "asc",
    },
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.transport.findMany({
  //       orderBy: {
  //         createdAt: "asc",
  //       },
  //     });
  //   },
  //   [`transports`],
  //   {
  //     revalidate: 86000,
  //     tags: [`transports`],
  //   }
  // )();
}

export async function getUserVehciles(userId: string) {
  return await unstable_cache(
    async () => {
      const vehicles = await prisma.userVehcile.findMany({
        where: {
          userId,
        },
        include: {
          vehicle: true,
        },
      });

      return vehicles.map((item) => {
        return {
          id: item.id,
          make: item.vehicle.make!,
          model: item.vehicle.model!,
          year: item.vehicle.year!,
          transmission: item.vehicle.transmission!,
          cylinders: item.vehicle.cylinders!,
          drive: item.vehicle.drive!,
        };
      });
    },
    [`${userId}-vehicles`],
    {
      revalidate: 86000,
      tags: [`${userId}-vehicles`],
    }
  )();
}

export async function fetchMakes(active?: boolean) {
  return await prisma.make.findMany({
    where: {
      ...(active && {
        active,
      }),
    },
    orderBy: {
      name: "asc",
    },
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.make.findMany({
  //       where: {
  //         ...(active && {
  //           active,
  //         }),
  //       },
  //       orderBy: {
  //         name: "asc",
  //       },
  //     });
  //   },
  //   [`makes`],
  //   {
  //     revalidate: 900,
  //     tags: [`makes`],
  //   }
  // )();
}

export async function getMake(id: string) {
  return await prisma.make.findUnique({
    where: { id },
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.make.findUnique({
  //       where: { id },
  //     });
  //   },
  //   [`makes`],
  //   {
  //     revalidate: 86000,
  //     tags: [`makes`],
  //   }
  // )();
}

export async function fetchMechanicMakes(mechanicId: string) {
  // return await prisma.mechanicMake.findMany({
  //   where: {
  //     userId: mechanicId,
  //   },
  //   ...(includeMake && {
  //     include: {
  //       make: true,
  //     },
  //   }),
  // });
  return await unstable_cache(
    async () => {
      return await prisma.mechanicMake.findMany({
        where: {
          userId: mechanicId,
          status: true,
        },
        include: {
          // ...(includeMake && {
          //   make: true,
          // }),
          make: true,
          categories: true,
        },
      });
    },
    [`${mechanicId}-makes`],
    {
      revalidate: 86000,
      tags: [`${mechanicId}-makes`],
    }
  )();
}

export async function fetchMechanicMakesName(mechanicId: string) {
  const brands = await prisma.mechanicMake.findMany({
    where: {
      userId: mechanicId,
    },
    select: {
      makeId: true,
    },
  });

  const makes = [];
  for (const brand of brands) {
    const make = await getMake(brand.makeId);
    makes.push(make?.name);
  }

  return makes;
  // return await unstable_cache(
  //   async () => {
  //     const brands = await prisma.mechanicMake.findMany({
  //       where: {
  //         userId: mechanicId,
  //       },
  //       select: {
  //         makeId: true,
  //       },
  //     });

  //     const makes = [];
  //     for (const brand of brands) {
  //       const make = await getMake(brand.makeId);
  //       makes.push(make?.name);
  //     }

  //     return makes;
  //   },
  //   [`${mechanicId}-makes`, `${mechanicId}-transports`],
  //   {
  //     revalidate: 86000,
  //     tags: [`${mechanicId}-makes`, `${mechanicId}-transports`],
  //   }
  // )();
}

export async function getMechanicTransports(mechanicId: string) {
  const brands = await prisma.mechanicMake.findMany({
    where: {
      userId: mechanicId,
      active: true,
    },
    select: {
      makeId: true,
    },
  });

  const makes: string[] = [];
  for (const brand of brands) {
    const make = await getMake(brand.makeId);
    makes.push(make?.name!);
  }

  return await prisma.vehicle.findMany({
    where: {
      make: {
        in: makes,
      },
    },
    include: {
      _count: {
        select: {
          // mechanicServices: {
          //   where: {
          //     userId: mechanicId,
          //   },
          // },
        },
      },
    },
    orderBy: [
      {
        make: "asc",
      },
      {
        year: "desc",
      },
    ],
  });
  // return await unstable_cache(
  //   async () => {
  //     const brands = await prisma.mechanicMake.findMany({
  //       where: {
  //         userId: mechanicId,
  //       },
  //       select: {
  //         makeId: true,
  //       },
  //     });

  //     const makes: string[] = [];
  //     for (const brand of brands) {
  //       const make = await getMake(brand.makeId);
  //       makes.push(make?.name!);
  //     }

  //     return await prisma.transport.findMany({
  //       where: {
  //         make: {
  //           in: makes,
  //         },
  //       },
  //       include: {
  //         _count: {
  //           select: {
  //             mechanicServices: {
  //               where: {
  //                 userId: mechanicId,
  //               },
  //             },
  //           },
  //         },
  //       },
  //       orderBy: [
  //         {
  //           make: "asc",
  //         },
  //         {
  //           year: "desc",
  //         },
  //       ],
  //     });
  //   },
  //   [`${mechanicId}-transports`],
  //   {
  //     revalidate: 86000,
  //     tags: [`${mechanicId}-transports`],
  //   }
  // )();
}

export async function fetchMechanicServices(
  mechanicId: string,
  includeService?: boolean
) {
  return await unstable_cache(
    async () => {
      return await prisma.mechanicService.findMany({
        where: {
          userId: mechanicId,
        },
        // ...(includeService && {
        //   include: {
        //     service: true,
        //   },
        // }),
        include: {
          service: true,
        },
      });
    },
    [`${mechanicId}-services`],
    {
      revalidate: 86000,
      tags: [`${mechanicId}-services`],
    }
  )();
}

export async function fetchServiceAreas() {
  return await prisma.serviceArea.findMany({
    include: {
      _count: {
        select: {
          mechanicServiceAreas: true,
        },
      },
    },
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.serviceArea.findMany({
  //       include: {
  //         _count: {
  //           select: {
  //             mechanicServiceAreas: true,
  //           },
  //         },
  //       },
  //     });
  //   },
  //   [`service-areas`],
  //   {
  //     revalidate: 86000,
  //     tags: [`service-areas`],
  //   }
  // )();
}
export async function fetchMechanicServiceArea(mechanicId: string) {
  return await prisma.mechanicServiceArea.findMany({
    where: {
      userId: mechanicId,
    },
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.mechanicServiceArea.findMany({
  //       where: {
  //         userId: mechanicId,
  //       },
  //     });
  //   },
  //   [`${mechanicId}-service-areas`, "service-areas"],
  //   {
  //     revalidate: 86000,
  //     tags: [`${mechanicId}-service-areas`, "service-areas"],
  //   }
  // )();
}

// fetch all services offer
export async function fetchServices(type?: string, active?: boolean) {
  return await prisma.service.findMany({
    where: {
      ...(type && {
        type:
          type === "all"
            ? {
                in: ["on-site-service", "estimate-service"],
              }
            : type,
      }),
      ...(active && {
        active: active,
      }),
    },
    include: {
      _count: {
        select: { questions: true },
      },
      questions: {
        include: {
          options: true,
        },
        orderBy: {
          order: "asc",
        },
      },
    },
    orderBy: {
      // name: "asc",
      order: "asc",
    },
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.service.findMany({
  //       where: {
  //         ...(type && {
  //           type:
  //             type === "all"
  //               ? {
  //                   in: ["on-site-service", "estimate-service"],
  //                 }
  //               : type,
  //         }),
  //         ...(active && {
  //           active: active,
  //         }),
  //       },
  //       include: {
  //         _count: {
  //           select: { questions: true },
  //         },
  //         questions: {
  //           include: {
  //             options: true,
  //           },
  //           orderBy: {
  //             order: "asc",
  //           },
  //         },
  //       },
  //       orderBy: {
  //         name: "asc",
  //       },
  //     });
  //   },
  //   [`services`, `${type}-services`],
  //   {
  //     revalidate: 86000,
  //     tags: [`services`, `${type}-services`],
  //   }
  // )();
}

export async function fetchServicesCount(type?: string, active?: boolean) {
  return await prisma.service.count({
    where: {
      ...(type && {
        type:
          type === "all"
            ? {
                in: ["on-site-service", "estimate-service"],
              }
            : type,
      }),
      ...(active && {
        active: active,
      }),
    },
  });
}

// get all services
export async function getServices(type?: string, active?: boolean) {
  return await unstable_cache(
    async () => {
      return await prisma.service.findMany({
        where: {
          ...(type && {
            type:
              type === "all"
                ? {
                    in: ["on-site-service", "estimate-service"],
                  }
                : type,
          }),
          ...(active && {
            active: active,
          }),
        },
        orderBy: {
          name: "asc",
        },
      });
    },
    [`services`],
    {
      revalidate: 86400,
      tags: [`services`],
    }
  )();
}

// get single service
export async function getService(id: string) {
  return await prisma.service.findUnique({
    where: { id },
    include: {
      questions: {
        include: {
          options: true,
        },
      },
    },
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.service.findUnique({
  //       where: { id },
  //       include: {
  //         questions: {
  //           include: {
  //             options: true,
  //           },
  //         },
  //       },
  //     });
  //   },
  //   [`services`, `${id}-questions`],
  //   {
  //     revalidate: 86000,
  //     tags: [`services`, `${id}-questions`],
  //   }
  // )();
}

// fetch transports base on conditions
export async function fetchTransports(value: string) {
  return await prisma.vehicle.findMany({
    where: {
      make: value,
    },
    orderBy: {
      createdAt: "asc",
    },
  });
  // return await unstable_cache(
  //   async () => {
  //     return await prisma.transport.findMany({
  //       where: {
  //         make: value,
  //       },
  //       orderBy: {
  //         createdAt: "asc",
  //       },
  //     });
  //   },
  //   [`transports`, `${value}-transports`],
  //   {
  //     revalidate: 86000,
  //     tags: [`transports`, `${value}-transports`],
  //   }
  // )();
}

// fetch transports base on conditions
export async function contactMessages() {
  return await unstable_cache(
    async () => {
      const messages = await prisma.contactMessage.findMany({
        orderBy: {
          createdAt: "desc",
        },
      });

      return messages.map((message) => ({
        id: message.id,
        name: message.name,
        phone: message.phone,
        email: message.email,
        subject: message.subject,
        isRead: message.isRead,
        createdAt: message.createdAt,
      }));
    },
    [`contact-messages`],
    {
      revalidate: 86000,
      tags: [`contact-messages`],
    }
  )();
}

export async function getContactMessage(id: string) {
  return await unstable_cache(
    async () => {
      return await prisma.contactMessage.findUnique({
        where: {
          id,
        },
        include: {
          reply: true,
        },
      });
    },
    [`${id}-contact-message`],
    {
      revalidate: 86000,
      tags: [`${id}-contact-message`],
    }
  )();
}

export async function getFeedbacks() {
  return await unstable_cache(
    async () => {
      const messages = await prisma.feedback.findMany({
        orderBy: {
          createdAt: "desc",
        },
        include: {
          user: {
            select: {
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      });

      return messages.map((message) => ({
        id: message.id,
        name: message.user?.name,
        phone: message.user?.phone,
        email: message.user?.email,
        subject: message.subject,
        isRead: message.isRead,
        createdAt: message.createdAt,
      }));
    },
    [`feedbacks`],
    {
      revalidate: 86000,
      tags: [`feedbacks`],
    }
  )();
}

export async function getFeedback(id: string) {
  return await unstable_cache(
    async () => {
      return await prisma.feedback.findUnique({
        where: {
          id,
        },
        include: {
          user: {
            select: {
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      });
    },
    [`${id}-feedback`],
    {
      revalidate: 86000,
      tags: [`${id}-feedback`],
    }
  )();
}

export async function fetchMechanicsFromServiceArea(zipcode: string) {
  const mechanics = await prisma.mechanicServiceArea.findMany({
    where: {
      serviceArea: {
        zipCode: zipcode,
      },
    },
  });

  return mechanics;
}

export async function getSettingByKey(key: string) {
  return await unstable_cache(
    async () => {
      return await prisma.setting.findUnique({
        where: {
          key,
        },
      });
    },
    [`${key}-settings`],
    {
      revalidate: 86000,
      tags: [`${key}-settings`],
    }
  )();
}

export async function getUserReferrals(userId: string) {
  return await unstable_cache(
    async () => {
      return await prisma.user.findMany({
        where: {
          referBy: userId,
        },
      });
    },
    [`${userId}-referrals`],
    {
      revalidate: 86000,
      tags: [`${userId}-referrals`],
    }
  )();
}

export async function getUserTransactions(userId: string) {
  return await unstable_cache(
    async () => {
      return await prisma.transaction.findMany({
        where: {
          userId,
        },
        include: {
          referral: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });
    },
    [`${userId}-transactions`],
    {
      revalidate: 86000,
      tags: [`${userId}-transactions`],
    }
  )();
}

export async function getUserWallet(userId: string) {
  return await unstable_cache(
    async () => {
      return (await prisma.wallet.findUnique({
        where: {
          userId,
        },
      })) as Wallet;
    },
    [`${userId}-wallet`],
    {
      revalidate: 86000,
      tags: [`${userId}-wallet`],
    }
  )();
}

export async function getSenders(estimatorId: string) {
  const userIds = await prisma.message.findMany({
    where: {
      receiverId: estimatorId,
    },
    select: {
      senderId: true,
    },
    distinct: ["senderId"],
  });

  const users = await prisma.user.findMany({
    where: {
      id: { in: userIds.map((user) => user.senderId) },
    },
    include: {
      _count: {
        select: {
          messages: {
            where: {
              isRead: false,
            },
          },
        },
      },
    },
  });

  const senders: Sender[] = [];
  users.forEach(async (user) => {
    senders.push({
      id: user.id,
      name: user.name,
      // email: maskEmail(user.email),
      email: user.email,
      unread: user._count.messages,
    });
  });

  return senders;

  // return await unstable_cache(
  //   async () => {
  //     return await prisma.user.findMany({
  //       where: {
  //         referBy: estimatorId,
  //       },
  //     });
  //   },
  //   [`referrals`],
  //   {
  //     revalidate: 86000,
  //     tags: [`-referrals`],
  //   }
  // )();
}

export async function getServiceLaborTime(serviceId: string) {
  // const serviceLabourTimes = await prisma.labourTime.findMany({
  //   where: {
  //     serviceId,
  //   },
  //   include: {
  //     transport: true,
  //   },
  // });

  // const transports: TransportLabourTime[] = [];
  // serviceLabourTimes.forEach(async (labourTime) => {
  //   transports.push({
  //     labourTimeId: labourTime.id,
  //     labourTime: labourTime.time,
  //     serviceId: labourTime.serviceId,
  //     ...labourTime.transport,
  //   });
  // });

  // return transports;

  return await unstable_cache(
    async () => {
      return await prisma.laborTime.findMany({
        where: {
          serviceId,
        },
      });
    },
    [`${serviceId}-labor-time`],
    {
      revalidate: 86400,
      tags: [`${serviceId}-labor-time`],
    }
  )();
}

export async function getLabourTime(serviceId: string, generationCode: string) {
  return await unstable_cache(
    async () => {
      const labourTime = await prisma.laborTime.findFirst({
        where: {
          serviceId,
          generationCode,
        },
      });

      let time = "";
      if (labourTime) {
        time = labourTime.minHrs;
        if (labourTime.maxHrs || labourTime.maxHrs !== "0") {
          time += " to " + labourTime.maxHrs;
        }
      }

      return time;
    },
    [`${serviceId}-labor-time`],
    {
      revalidate: 86400,
      tags: [`${serviceId}-labor-time`],
    }
  )();
}
export async function getTransportId(vehicleId: string) {
  return vehicleId;
  return await unstable_cache(
    async () => {
      const vehicle = (await prisma.vehicle.findUnique({
        where: {
          id: vehicleId,
        },
      })) as Vehicle;

      return vehicle ? vehicle.id : null;
    },
    [`${vehicleId}-transport`],
    {
      revalidate: 900,
      tags: [`${vehicleId}-transport`],
    }
  )();
}

export async function getVehicleId(data: {
  make: string;
  model: string;
  year: string;
  transmission: string;
  cylinders: string;
  drive: string;
}) {
  return await unstable_cache(
    async () => {
      return await prisma.vehicle.findFirst({
        where: {
          ...(data.make !== "" && {
            make: data.make,
          }),
          ...(data.make !== "" && {
            year: data.year,
          }),
          ...(data.make !== "" && {
            model: data.model,
          }),
          ...(data.transmission !== "" && {
            transmission: data.transmission,
          }),
          ...(data.make !== "" && {
            cylinders: data.cylinders,
          }),
          ...(data.drive !== "" && {
            drive: data.drive,
          }),
        },
        select: {
          id: true,
        },
      });
    },
    [`vehicles`],
    {
      revalidate: 86400,
      tags: [`vehicles`],
    }
  )();
}

export async function getCategories() {
  return await unstable_cache(
    async () => {
      const categories = await prisma.vehicle.findMany({
        select: {
          category: true,
        },
        distinct: ["category"],
      });

      return categories.map((item) => capitalize(item.category!));
    },
    [`vehicles`],
    {
      revalidate: 86000,
      tags: [`vehicles`],
    }
  )();
}
export async function getGenerationCodes() {
  return await unstable_cache(
    async () => {
      const codes = await prisma.vehicle.findMany({
        select: {
          generationCode: true,
        },
        distinct: ["generationCode"],
      });

      return codes.map((item) => item.generationCode);
    },
    [`vehicles`],
    {
      revalidate: 86000,
      tags: [`vehicles`],
    }
  )();
}

export async function getMechanicSchedule(mechanicId: string) {
  return await unstable_cache(
    async () => {
      const schedules = await prisma.workingSchedule.findMany({
        where: { mechanicId },
      });

      return schedules;
    },
    [`${mechanicId}-working-schedule`],
    {
      revalidate: 86000,
      tags: [`${mechanicId}-working-schedule`],
    }
  )();
}

export async function getMechanicTimeSlots(mechanicId: string) {
  return await unstable_cache(
    async () => {
      const timeslots = await prisma.timeSlot.findMany({
        where: {
          mechanicId,
          status: {
            not: "rejected",
          },
        },
        // include: {
        //   estimate: true,
        // },
      });

      return timeslots;
    },
    [`${mechanicId}-time-slots`],
    {
      revalidate: 86000,
      tags: [`${mechanicId}-time-slots`],
    }
  )();
}

export async function getMechanicAppsToShare(mechanicId: string) {
  return await unstable_cache(
    async () => {
      return await prisma.appsToShare.findMany({
        where: {
          mechanicId,
        },
      });
    },
    [`${mechanicId}-apps`],
    {
      revalidate: 86400,
      tags: [`${mechanicId}-apps`],
    }
  )();
}

export async function getRentalCars(active?: boolean) {
  return await unstable_cache(
    async () => {
      return await prisma.rentalCar.findMany({
        where: {
          ...(active && {
            active,
          }),
        },
      });
    },
    [`rental-cars`],
    {
      revalidate: 86400,
      tags: [`rental-cars`],
    }
  )();
}

export async function getUserRentalCarRequests(userId?: string) {
  return await unstable_cache(
    async () => {
      return await prisma.rentalCarRequest.findMany({
        where: {
          userId,
        },
      });
    },
    [`${userId}-rental-cars-requests`],
    {
      revalidate: 86400,
      tags: [`${userId}-rental-cars-requests`],
    }
  )();
}

export async function getFormattedRentalCarRequests() {
  return await unstable_cache(
    async () => {
      const requests = await prisma.rentalCarRequest.findMany({
        include: {
          user: true,
          rentalCar: true,
        },
      });

      return requests.map((request) => {
        return {
          id: request.id,
          userId: request.userId,
          rentalCarId: request.rentalCarId,
          insuranceImage: request.insuranceImage,
          status: request.status,
          createdAt: request.createdAt.toLocaleString("en-US", {
            year: "numeric",
            month: "numeric",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
          updatedAt: request.updatedAt.toLocaleString("en-US", {
            year: "numeric",
            month: "numeric",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
          userName: request.user.name,
          userEmail: request.user.email,
          rentalCarTitle: request.rentalCar.title,
          rentalCarImage: request.rentalCar.image,
        };
      });
    },
    [`rental-cars-requests`],
    {
      revalidate: 86400,
      tags: [`rental-cars-requests`],
    }
  )();
}

export async function getShadeSizes() {
  return await prisma.shadeSize.findMany({
    orderBy: {
      createdAt: "asc",
    },
  });
}

export async function getShadeSizePrice() {
  const sizePrices = await prisma.shadeSize.groupBy({
    by: ["size"],
    _min: {
      sizePrice: true,
    },
  });

  const dSeriesPrices = await prisma.shadeSize.groupBy({
    by: ["dSeriesSize"],
    _min: {
      dSeriesPrice: true,
    },
  });
  const cSeriesPrices = await prisma.shadeSize.groupBy({
    by: ["cSeriesSize"],
    _min: {
      cSeriesPrice: true,
    },
  });

  const customOrder = ["XS", "Small", "Medium", "Large", "XL", "XXL", "3-X-L"];

  return {
    normalSizes: sizePrices
      .map((item) => ({
        size: item.size!,
        sizePrice: String(item._min.sizePrice ?? 0),
      }))
      .sort(
        (a, b) => customOrder.indexOf(a.size) - customOrder.indexOf(b.size)
      ),
    dSeriesSizes: dSeriesPrices
      .map((item) => ({
        size: item.dSeriesSize!,
        sizePrice: String(item._min.dSeriesPrice ?? 0),
      }))
      .sort((a, b) => a.size.localeCompare(b.size)),
    cSeriesSizes: cSeriesPrices
      .map((item) => ({
        size: item.cSeriesSize!,
        sizePrice: String(item._min.cSeriesPrice ?? 0),
      }))
      .sort((a, b) => a.size.localeCompare(b.size)),
  };
}
